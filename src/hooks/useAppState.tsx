import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import builtinRaw from '../data/builtinQuestions.json';
import type { ActiveQuizSession, ExamResult, NavTab, Question, UserData } from '../types/quiz';
import {
  calculateStreakDays,
  createEmptyUserData,
  formatDateKey,
  getDueReviewQuestionIds,
  loadUserData,
  saveUserData,
} from '../services/storage';
import { defaultSyncAdapter, type SyncStatus } from '../services/syncAdapter';

export interface ToastItem {
  id: number;
  message: string;
  tone?: 'brand' | 'danger' | 'amber' | 'neutral';
}

interface AppContextValue {
  questions: Question[];
  questionMap: Map<string, Question>;
  userData: UserData;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  session: ActiveQuizSession | null;
  startSession: (s: ActiveQuizSession) => void;
  closeSession: () => void;

  // 核心数据操作
  recordAnswer: (questionId: string, isCorrect: boolean, opts?: { isReview?: boolean }) => void;
  toggleFavorite: (questionId: string) => void;
  toggleQuestionTag: (questionId: string, tag: string) => void;
  addCustomTag: (tag: string) => void;
  saveNote: (questionId: string, text: string) => void;
  cutWrongQuestion: (questionId: string) => void;
  restoreWrongQuestion: (questionId: string) => void;
  saveExamResult: (result: ExamResult) => void;
  importQuestions: (incoming: Question[]) => number;
  clearCustomQuestions: () => void;
  restoreFullBackup: (data: UserData) => void;
  resetAllProgress: () => void;

  // 派生统计
  todayCount: number;
  streakDays: number;
  dueReviewIds: string[];
  activeWrongIds: string[];
  masteredWrongIds: string[];
  syncStatus: SyncStatus;

  // 轻量提示
  toasts: ToastItem[];
  showToast: (message: string, tone?: ToastItem['tone']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const BUILTIN_QUESTIONS = builtinRaw as Question[];

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userData, setUserData] = useState<UserData>(() => loadUserData());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [session, setSession] = useState<ActiveQuizSession | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    saveUserData(userData);
  }, [userData]);

  const showToast = useCallback((message: string, tone: ToastItem['tone'] = 'brand') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const questions = useMemo(() => {
    return [...BUILTIN_QUESTIONS, ...(userData.customQuestions || [])];
  }, [userData.customQuestions]);

  const questionMap = useMemo(() => {
    const m = new Map<string, Question>();
    for (const q of questions) m.set(q.id, q);
    return m;
  }, [questions]);

  const startSession = useCallback((s: ActiveQuizSession) => {
    if (!s.questionIds.length) {
      showToast('当前条件下暂无题目可练习', 'amber');
      return;
    }
    setSession(s);
  }, [showToast]);

  const closeSession = useCallback(() => {
    setSession((prev) => {
      if (prev?.returnTab) setActiveTab(prev.returnTab);
      return null;
    });
  }, []);

  const recordAnswer = useCallback(
    (questionId: string, isCorrect: boolean, opts?: { isReview?: boolean }) => {
      const now = Date.now();
      const todayKey = formatDateKey(new Date(now));

      setUserData((prev) => {
        const prevAnswered = prev.answeredMap[questionId] || {
          lastCorrect: false,
          attempts: 0,
          correctCount: 0,
          lastAt: 0,
        };

        const nextAnswered = {
          ...prev.answeredMap,
          [questionId]: {
            lastCorrect: isCorrect,
            attempts: prevAnswered.attempts + 1,
            correctCount: prevAnswered.correctCount + (isCorrect ? 1 : 0),
            lastAt: now,
          },
        };

        const nextDaily = {
          ...prev.dailyActivity,
          [todayKey]: (prev.dailyActivity[todayKey] || 0) + 1,
        };

        const nextWrong = { ...prev.wrongBook };
        const existingWrong = nextWrong[questionId];

        if (!isCorrect) {
          nextWrong[questionId] = {
            questionId,
            wrongCount: (existingWrong?.wrongCount || 0) + 1,
            consecutiveCorrect: 0,
            firstWrongAt: existingWrong?.firstWrongAt || now,
            lastWrongAt: now,
            lastReviewedAt: opts?.isReview ? now : existingWrong?.lastReviewedAt,
            ebbinghausStage: 0,
            mastered: false,
          };
        } else if (existingWrong && !existingWrong.mastered) {
          const nextStreak = existingWrong.consecutiveCorrect + 1;
          const autoMastered = nextStreak >= 2;
          nextWrong[questionId] = {
            ...existingWrong,
            consecutiveCorrect: nextStreak,
            lastReviewedAt: now,
            ebbinghausStage: existingWrong.ebbinghausStage + 1,
            mastered: autoMastered,
          };
          if (autoMastered) {
            window.setTimeout(() => showToast('连对 2 次，已自动斩掉此错题！', 'brand'), 120);
          }
        }

        return {
          ...prev,
          updatedAt: now,
          dailyActivity: nextDaily,
          answeredMap: nextAnswered,
          wrongBook: nextWrong,
        };
      });
    },
    [showToast]
  );

  const toggleFavorite = useCallback(
    (questionId: string) => {
      setUserData((prev) => {
        const nextFav = { ...prev.favorites };
        if (nextFav[questionId]) {
          delete nextFav[questionId];
          window.setTimeout(() => showToast('已取消收藏', 'neutral'), 0);
        } else {
          nextFav[questionId] = { questionId, addedAt: Date.now(), tags: [] };
          window.setTimeout(() => showToast('已加入收藏夹', 'amber'), 0);
        }
        return { ...prev, favorites: nextFav };
      });
    },
    [showToast]
  );

  const toggleQuestionTag = useCallback((questionId: string, tag: string) => {
    setUserData((prev) => {
      const nextFav = { ...prev.favorites };
      const cur = nextFav[questionId] || { questionId, addedAt: Date.now(), tags: [] };
      const exists = cur.tags.includes(tag);
      const nextTags = exists ? cur.tags.filter((t) => t !== tag) : [...cur.tags, tag];
      nextFav[questionId] = { ...cur, tags: nextTags };
      return { ...prev, favorites: nextFav };
    });
  }, []);

  const addCustomTag = useCallback(
    (tag: string) => {
      const clean = tag.trim();
      if (!clean) return;
      setUserData((prev) => {
        if (prev.customTags.includes(clean)) return prev;
        return { ...prev, customTags: [...prev.customTags, clean] };
      });
      showToast(`已新增标签「${clean}」`, 'brand');
    },
    [showToast]
  );

  const saveNote = useCallback((questionId: string, text: string) => {
    setUserData((prev) => {
      const nextNotes = { ...prev.notes };
      if (!text.trim()) delete nextNotes[questionId];
      else nextNotes[questionId] = text;
      return { ...prev, notes: nextNotes };
    });
  }, []);

  const cutWrongQuestion = useCallback(
    (questionId: string) => {
      setUserData((prev) => {
        const existing = prev.wrongBook[questionId];
        if (!existing) return prev;
        return {
          ...prev,
          wrongBook: {
            ...prev.wrongBook,
            [questionId]: { ...existing, mastered: true, lastReviewedAt: Date.now() },
          },
        };
      });
      showToast('已手动斩掉该错题', 'brand');
    },
    [showToast]
  );

  const restoreWrongQuestion = useCallback(
    (questionId: string) => {
      setUserData((prev) => {
        const existing = prev.wrongBook[questionId];
        if (!existing) return prev;
        return {
          ...prev,
          wrongBook: {
            ...prev.wrongBook,
            [questionId]: { ...existing, mastered: false, consecutiveCorrect: 0, ebbinghausStage: 0 },
          },
        };
      });
      showToast('已移回待攻克错题本', 'amber');
    },
    [showToast]
  );

  const saveExamResult = useCallback((result: ExamResult) => {
    setUserData((prev) => ({
      ...prev,
      examHistory: [result, ...prev.examHistory].slice(0, 30),
    }));
  }, []);

  const importQuestions = useCallback(
    (incoming: Question[]) => {
      if (!incoming.length) return 0;
      setUserData((prev) => {
        const existingIds = new Set([...BUILTIN_QUESTIONS.map((q) => q.id), ...prev.customQuestions.map((q) => q.id)]);
        const deduped = incoming.map((q, idx) =>
          existingIds.has(q.id) ? { ...q, id: `${q.id}_${Date.now()}_${idx}` } : q
        );
        return {
          ...prev,
          customQuestions: [...prev.customQuestions, ...deduped],
        };
      });
      showToast(`成功导入 ${incoming.length} 道新题目`, 'brand');
      return incoming.length;
    },
    [showToast]
  );

  const clearCustomQuestions = useCallback(() => {
    setUserData((prev) => ({ ...prev, customQuestions: [] }));
    showToast('已清空全部自定义导入题目', 'neutral');
  }, [showToast]);

  const restoreFullBackup = useCallback(
    (data: UserData) => {
      setUserData({ ...createEmptyUserData(), ...data, updatedAt: Date.now() });
      showToast('学习记录与笔记已成功恢复', 'brand');
    },
    [showToast]
  );

  const resetAllProgress = useCallback(() => {
    setUserData((prev) => ({
      ...createEmptyUserData(),
      customQuestions: prev.customQuestions,
    }));
    showToast('刷题统计与错题本已重置', 'neutral');
  }, [showToast]);

  const todayCount = userData.dailyActivity[formatDateKey()] || 0;
  const streakDays = useMemo(() => calculateStreakDays(userData.dailyActivity), [userData.dailyActivity]);

  const activeWrongIds = useMemo(
    () =>
      Object.values(userData.wrongBook)
        .filter((w) => !w.mastered && questionMap.has(w.questionId))
        .sort((a, b) => b.lastWrongAt - a.lastWrongAt)
        .map((w) => w.questionId),
    [userData.wrongBook, questionMap]
  );

  const masteredWrongIds = useMemo(
    () =>
      Object.values(userData.wrongBook)
        .filter((w) => w.mastered && questionMap.has(w.questionId))
        .map((w) => w.questionId),
    [userData.wrongBook, questionMap]
  );

  const dueReviewIds = useMemo(
    () => getDueReviewQuestionIds(userData.wrongBook).filter((id) => questionMap.has(id)),
    [userData.wrongBook, questionMap]
  );

  const syncStatus = useMemo(() => defaultSyncAdapter.getStatus(), []);

  return (
    <AppContext.Provider
      value={{
        questions,
        questionMap,
        userData,
        activeTab,
        setActiveTab,
        session,
        startSession,
        closeSession,
        recordAnswer,
        toggleFavorite,
        toggleQuestionTag,
        addCustomTag,
        saveNote,
        cutWrongQuestion,
        restoreWrongQuestion,
        saveExamResult,
        importQuestions,
        clearCustomQuestions,
        restoreFullBackup,
        resetAllProgress,
        todayCount,
        streakDays,
        dueReviewIds,
        activeWrongIds,
        masteredWrongIds,
        syncStatus,
        toasts,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
