import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  PenTool,
  PanelRightClose,
  PanelRightOpen,
  Grid3X3,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { QuestionCard, type QuestionAnswerState } from '../components/QuestionCard';
import { AnswerSheetPanel } from '../components/AnswerSheetPanel';
import { gradeObjectiveQuestion } from '../services/storage';
import type { Question } from '../types/quiz';

const EMPTY_STATE: QuestionAnswerState = {
  submitted: false,
  isCorrect: null,
  selectedIndices: [],
  blankInputs: [],
  revealedSubjective: false,
};

interface LeavingCard {
  question: Question;
  index: number;
  state: QuestionAnswerState;
  dir: 'next' | 'prev';
  key: string;
}

export const QuizRunnerPage: React.FC = () => {
  const {
    session,
    closeSession,
    updateSessionIndex,
    questionMap,
    recordAnswer,
    toggleFavorite,
    userData,
    updatePreferences,
    showToast,
  } = useAppState();

  const [currentIndex, setCurrentIndex] = useState(session?.initialIndex || 0);
  const [navDir, setNavDir] = useState<'next' | 'prev' | 'none'>('none');
  const [leaving, setLeaving] = useState<LeavingCard | null>(null);
  const [states, setStates] = useState<Record<string, QuestionAnswerState>>({});
  const [mode, setMode] = useState<'practice' | 'recite' | 'wrong_redo' | 'daily'>(
    session?.mode || 'practice'
  );
  const [rightOpen, setRightOpen] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // 实时跟手滑动拖拽状态
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const touchRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    lockedAxis: 'x' | 'y' | null;
  } | null>(null);

  const autoTimerRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<number | null>(null);

  const sessionQuestions = useMemo(() => {
    if (!session) return [];
    return session.questionIds
      .map((id) => questionMap.get(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));
  }, [session, questionMap]);

  const currentQuestion = sessionQuestions[currentIndex];
  const currentState: QuestionAnswerState = currentQuestion
    ? states[currentQuestion.id] || EMPTY_STATE
    : EMPTY_STATE;

  const clearAutoTimer = () => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearAutoTimer();
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    updateSessionIndex(currentIndex);
  }, [currentIndex, updateSessionIndex]);

  const jumpToIndex = useCallback(
    (nextIdx: number) => {
      clearAutoTimer();
      const clamped = Math.max(0, Math.min(sessionQuestions.length - 1, nextIdx));
      if (clamped === currentIndex) return;

      const dir: 'next' | 'prev' = clamped > currentIndex ? 'next' : 'prev';
      const oldQ = sessionQuestions[currentIndex];
      if (oldQ) {
        setLeaving({
          question: oldQ,
          index: currentIndex,
          state: states[oldQ.id] || EMPTY_STATE,
          dir,
          key: `leave-${oldQ.id}-${Date.now()}`,
        });
        if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = window.setTimeout(() => setLeaving(null), 320);
      }

      setDragX(0);
      setIsDragging(false);
      setNavDir(dir);
      setCurrentIndex(clamped);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentIndex, sessionQuestions, states]
  );

  const goPrev = useCallback(() => {
    if (currentIndex > 0) jumpToIndex(currentIndex - 1);
  }, [currentIndex, jumpToIndex]);

  const goNext = useCallback(() => {
    if (currentIndex < sessionQuestions.length - 1) jumpToIndex(currentIndex + 1);
  }, [currentIndex, sessionQuestions.length, jumpToIndex]);

  const updateCurrentState = useCallback(
    (next: QuestionAnswerState) => {
      if (!currentQuestion) return;
      setStates((prev) => ({ ...prev, [currentQuestion.id]: next }));
    },
    [currentQuestion]
  );

  const handleCommitted = useCallback(
    (isCorrect: boolean) => {
      if (!currentQuestion) return;
      recordAnswer(currentQuestion.id, isCorrect, { isReview: mode === 'wrong_redo' });

      if (
        isCorrect &&
        userData.preferences.autoAdvance &&
        mode !== 'recite' &&
        currentIndex < sessionQuestions.length - 1
      ) {
        clearAutoTimer();
        autoTimerRef.current = window.setTimeout(() => {
          jumpToIndex(currentIndex + 1);
        }, 680);
      }
    },
    [currentQuestion, mode, recordAnswer, userData.preferences.autoAdvance, currentIndex, sessionQuestions.length, jumpToIndex]
  );

  const cycleFontScale = () => {
    const order: Array<'sm' | 'md' | 'lg'> = ['sm', 'md', 'lg'];
    const cur = userData.preferences.fontScale;
    const next = order[(order.indexOf(cur) + 1) % order.length];
    updatePreferences({ fontScale: next });
    showToast(`已切换字号：${next === 'sm' ? '紧凑' : next === 'lg' ? '大字护眼' : '标准舒适'}`, 'neutral');
  };

  // 键盘快捷键
  useEffect(() => {
    if (!currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const key = e.key.toLowerCase();
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
        return;
      }
      if (key === 's') {
        e.preventDefault();
        toggleFavorite(currentQuestion.id);
        return;
      }

      const optMap: Record<string, number> = {
        a: 0, b: 1, c: 2, d: 3, e: 4,
        '1': 0, '2': 1, '3': 2, '4': 3, '5': 4,
      };
      if (key in optMap && mode !== 'recite' && !currentState.submitted) {
        const idx = optMap[key];
        const maxOpts = currentQuestion.type === 'boolean' ? 2 : currentQuestion.options?.length || 0;
        if (idx < maxOpts) {
          e.preventDefault();
          if (currentQuestion.type === 'single' || currentQuestion.type === 'boolean') {
            const ok = gradeObjectiveQuestion(currentQuestion, [idx]);
            updateCurrentState({ ...currentState, selectedIndices: [idx], submitted: true, isCorrect: ok });
            handleCommitted(ok);
          } else if (currentQuestion.type === 'multiple') {
            const exists = currentState.selectedIndices.includes(idx);
            const nextSel = exists
              ? currentState.selectedIndices.filter((x) => x !== idx)
              : [...currentState.selectedIndices, idx].sort((a, b) => a - b);
            updateCurrentState({ ...currentState, selectedIndices: nextSel });
          }
          return;
        }
      }

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (
          currentQuestion.type === 'multiple' &&
          mode !== 'recite' &&
          !currentState.submitted &&
          currentState.selectedIndices.length > 0
        ) {
          const ok = gradeObjectiveQuestion(currentQuestion, currentState.selectedIndices);
          updateCurrentState({ ...currentState, submitted: true, isCorrect: ok });
          handleCommitted(ok);
        } else if (currentIndex < sessionQuestions.length - 1) {
          goNext();
        } else {
          showToast('已是最后一题啦！', 'brand');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentQuestion,
    currentState,
    currentIndex,
    sessionQuestions.length,
    mode,
    goPrev,
    goNext,
    toggleFavorite,
    updateCurrentState,
    handleCommitted,
    showToast,
  ]);

  if (!session || !currentQuestion) return null;

  const progressPct = Math.round(((currentIndex + 1) / sessionQuestions.length) * 100);
  const doneInSession = Object.values(states).filter((s) => s.submitted).length;
  const correctInSession = Object.values(states).filter((s) => s.submitted && s.isCorrect).length;

  // 实时跟手卡片划过手势
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag && ['INPUT', 'TEXTAREA'].includes(tag)) return;
    touchRef.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      startTime: Date.now(),
      lockedAxis: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const t = touchRef.current;
    if (!t || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - t.startX;
    const dy = e.touches[0].clientY - t.startY;

    if (!t.lockedAxis) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        t.lockedAxis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
      }
    }
    if (t.lockedAxis !== 'x') return;

    // 边界橡皮筋阻尼（第一题向右拖或最后一题向左拖时有柔和阻力）
    const atStart = currentIndex === 0 && dx > 0;
    const atEnd = currentIndex === sessionQuestions.length - 1 && dx < 0;
    const damped = atStart || atEnd ? dx * 0.24 : dx * 0.85;
    setIsDragging(true);
    setDragX(damped);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const t = touchRef.current;
    touchRef.current = null;
    if (!t || t.lockedAxis !== 'x') {
      setIsDragging(false);
      setDragX(0);
      return;
    }

    const dx = e.changedTouches[0].clientX - t.startX;
    const dt = Math.max(1, Date.now() - t.startTime);
    const velocity = Math.abs(dx) / dt; // px/ms

    const shouldAdvance = (Math.abs(dx) > 62 || (Math.abs(dx) > 32 && velocity > 0.35));
    setIsDragging(false);

    if (shouldAdvance && dx < 0 && currentIndex < sessionQuestions.length - 1) {
      jumpToIndex(currentIndex + 1);
    } else if (shouldAdvance && dx > 0 && currentIndex > 0) {
      jumpToIndex(currentIndex - 1);
    } else {
      // 未达切题阈值，平滑弹回原位
      setDragX(0);
    }
  };

  const dragStyle: React.CSSProperties =
    isDragging || dragX !== 0
      ? {
          transform: `translate3d(${dragX}px, 0, 0) rotate(${(dragX * 0.014).toFixed(2)}deg)`,
          opacity: Math.max(0.76, 1 - Math.abs(dragX) / 560),
          transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease',
        }
      : {};

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] overflow-x-hidden">
      {/* 顶部专注顶栏 */}
      <header className="sticky top-0 z-30 safe-top bg-[var(--surface)]/92 backdrop-blur-md border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={closeSession}
              className="option-press p-2 -ml-1.5 rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-pointer"
              title="返回"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[14px] sm:text-[14.5px] font-semibold text-[var(--text-primary)] truncate">
                {session.title}
              </div>
              {session.subtitle && (
                <div className="text-[11px] text-[var(--text-muted)] truncate hidden sm:block">
                  {session.subtitle}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={cycleFontScale}
              className="option-press px-2.5 py-1.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[12px] font-semibold text-[var(--text-secondary)] cursor-pointer"
              title="调节题目字号"
            >
              {userData.preferences.fontScale === 'sm' ? 'A-' : userData.preferences.fontScale === 'lg' ? 'A+' : 'A'}
            </button>

            <button
              onClick={() => {
                const next = !userData.preferences.autoAdvance;
                updatePreferences({ autoAdvance: next });
                showToast(next ? '已开启「答对自动丝滑划入下一题」' : '已关闭自动切题', 'neutral');
              }}
              className={`option-press p-1.5 rounded-xl border cursor-pointer ${
                userData.preferences.autoAdvance
                  ? 'bg-[var(--brand-soft)] border-[var(--brand-border)] text-[var(--brand)]'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
              title="答对自动下一题"
            >
              <Zap className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMode((m) => (m === 'recite' ? 'practice' : 'recite'))}
              className={`option-press flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-[12px] sm:text-[12.5px] font-medium border cursor-pointer ${
                mode === 'recite'
                  ? 'bg-[var(--amber-soft)] border-[var(--amber-border)] text-[var(--amber)]'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {mode === 'recite' ? <Eye className="w-3.5 h-3.5" /> : <PenTool className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{mode === 'recite' ? '背题中' : '背题模式'}</span>
            </button>

            <button
              onClick={() => setMobileSheetOpen(true)}
              className="lg:hidden option-press flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[12px] text-[var(--text-secondary)]"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>
                {currentIndex + 1}/{sessionQuestions.length}
              </span>
            </button>

            <button
              onClick={() => setRightOpen((v) => !v)}
              className="hidden lg:flex option-press items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[12.5px] text-[var(--text-secondary)] cursor-pointer"
            >
              {rightOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
              <span>{rightOpen ? '收起侧栏' : '答题卡'}</span>
            </button>
          </div>
        </div>

        <div className="h-[3px] bg-[var(--bg-subtle)] w-full">
          <div
            className="h-full bg-[var(--brand)] transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* 主体：双卡片划过舞台 */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex gap-6 items-start">
        <div
          className="flex-1 min-w-0 max-w-3xl mx-auto w-full pb-28 lg:pb-8"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {doneInSession > 0 && mode !== 'recite' && (
            <div className="mb-4 flex items-center justify-between px-4 py-2 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-[12.5px] text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[var(--brand)]" />
                本次已答 {doneInSession} 题 · 答对 {correctInSession} 题
              </span>
              <span className="font-semibold text-[var(--brand)]">
                正确率 {Math.round((correctInSession / doneInSession) * 100)}%
              </span>
            </div>
          )}

          {/* 卡片划过叠层舞台：旧卡划出 + 新卡同步划入 + 实时跟手拖拽 */}
          <div className="relative">
            {/* 正在划出的旧卡片 */}
            {leaving && (
              <div
                key={leaving.key}
                className={`pointer-events-none absolute inset-x-0 top-0 z-10 ${
                  leaving.dir === 'next' ? 'animate-q-leave-next' : 'animate-q-leave-prev'
                }`}
                aria-hidden="true"
              >
                <QuestionCard
                  question={leaving.question}
                  index={leaving.index}
                  total={sessionQuestions.length}
                  mode={mode}
                  answerState={leaving.state}
                  onUpdateState={() => {}}
                  showExplanationInline={false}
                />
              </div>
            )}

            {/* 当前主卡片（带跟手拖拽 + 划入过渡） */}
            <div style={dragStyle}>
              <div
                key={`${currentQuestion.id}-${currentIndex}`}
                className={
                  navDir === 'next'
                    ? 'animate-q-next'
                    : navDir === 'prev'
                      ? 'animate-q-prev'
                      : ''
                }
              >
                <QuestionCard
                  question={currentQuestion}
                  index={currentIndex}
                  total={sessionQuestions.length}
                  mode={mode}
                  answerState={currentState}
                  onUpdateState={updateCurrentState}
                  onCommittedResult={handleCommitted}
                />
              </div>
            </div>
          </div>

          {/* PC 底部翻页 */}
          <div className="hidden lg:flex items-center justify-between mt-5">
            <button
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="option-press flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 text-[14px] font-medium cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>上一题</span>
            </button>

            <span className="text-[12.5px] text-[var(--text-muted)]">
              键盘 A–E 选答案 · Enter / Space 卡片划入下一题 · S 收藏
            </span>

            <button
              onClick={currentIndex === sessionQuestions.length - 1 ? closeSession : goNext}
              className="option-press flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[14px] font-medium cursor-pointer"
            >
              <span>{currentIndex === sessionQuestions.length - 1 ? '完成本次练习' : '下一题'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {rightOpen && (
          <aside className="hidden lg:block w-80 shrink-0 sticky top-20 paper-card p-5 max-h-[calc(100vh-6.5rem)] overflow-y-auto">
            <AnswerSheetPanel
              questions={sessionQuestions}
              currentIndex={currentIndex}
              states={states}
              onJump={jumpToIndex}
            />
          </aside>
        )}
      </div>

      {/* 手机 / 平板悬浮微磨砂切题栏 */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 pointer-events-none px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <footer
          className="pointer-events-auto max-w-md mx-auto rounded-[24px] bg-[var(--surface)]/88 backdrop-blur-xl border border-[var(--border)] px-3 py-2 flex items-center justify-between gap-2"
          style={{ boxShadow: 'var(--shadow-float)' }}
        >
          <button
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="option-press flex items-center gap-1 px-3.5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] disabled:opacity-35 text-[13.5px] font-medium"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>上一题</span>
          </button>

          <span className="text-[12px] text-[var(--text-muted)]">← 跟手划过切题 →</span>

          <button
            onClick={currentIndex === sessionQuestions.length - 1 ? closeSession : goNext}
            className="option-press flex items-center gap-1 px-4 py-2 rounded-2xl bg-[var(--brand)] text-white text-[13.5px] font-medium"
          >
            <span>{currentIndex === sessionQuestions.length - 1 ? '完成' : '下一题'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </div>

      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full max-h-[78vh] rounded-t-3xl bg-[var(--surface)] p-5 overflow-y-auto safe-bottom animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <AnswerSheetPanel
              questions={sessionQuestions}
              currentIndex={currentIndex}
              states={states}
              onJump={jumpToIndex}
              onCloseMobile={() => setMobileSheetOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
