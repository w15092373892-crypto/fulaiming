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

const EMPTY_STATE: QuestionAnswerState = {
  submitted: false,
  isCorrect: null,
  selectedIndices: [],
  blankInputs: [],
  revealedSubjective: false,
};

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
  const [navDir, setNavDir] = useState<'next' | 'prev'>('next');
  const [states, setStates] = useState<Record<string, QuestionAnswerState>>({});
  const [mode, setMode] = useState<'practice' | 'recite' | 'wrong_redo' | 'daily'>(
    session?.mode || 'practice'
  );
  const [rightOpen, setRightOpen] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const autoTimerRef = useRef<number | null>(null);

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

  useEffect(() => () => clearAutoTimer(), []);

  // 记录上次做到哪一题，首页「继续上次练习」可无缝恢复
  useEffect(() => {
    updateSessionIndex(currentIndex);
  }, [currentIndex, updateSessionIndex]);

  const jumpToIndex = useCallback(
    (nextIdx: number) => {
      clearAutoTimer();
      const clamped = Math.max(0, Math.min(sessionQuestions.length - 1, nextIdx));
      if (clamped === currentIndex) return;
      setNavDir(clamped > currentIndex ? 'next' : 'prev');
      setCurrentIndex(clamped);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentIndex, sessionQuestions.length]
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

      // 答对后温和停顿 0.65s 展示正确反馈，再平滑滑入下一题
      if (
        isCorrect &&
        userData.preferences.autoAdvance &&
        mode !== 'recite' &&
        currentIndex < sessionQuestions.length - 1
      ) {
        clearAutoTimer();
        autoTimerRef.current = window.setTimeout(() => {
          setNavDir('next');
          setCurrentIndex((i) => Math.min(sessionQuestions.length - 1, i + 1));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 650);
      }
    },
    [currentQuestion, mode, recordAnswer, userData.preferences.autoAdvance, currentIndex, sessionQuestions.length]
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

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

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
            {/* 字号 A-/A+ 循环切换 */}
            <button
              onClick={cycleFontScale}
              className="option-press px-2.5 py-1.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[12px] font-semibold text-[var(--text-secondary)] cursor-pointer"
              title="调节题目字号"
            >
              {userData.preferences.fontScale === 'sm' ? 'A-' : userData.preferences.fontScale === 'lg' ? 'A+' : 'A'}
            </button>

            {/* 答对自动下一题快捷开关 */}
            <button
              onClick={() => {
                const next = !userData.preferences.autoAdvance;
                updatePreferences({ autoAdvance: next });
                showToast(next ? '已开启「答对自动丝滑下一题」' : '已关闭自动切题', 'neutral');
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

            {/* 刷题 / 背题切换 */}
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

            {/* 手机答题卡 */}
            <button
              onClick={() => setMobileSheetOpen(true)}
              className="lg:hidden option-press flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[12px] text-[var(--text-secondary)]"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>
                {currentIndex + 1}/{sessionQuestions.length}
              </span>
            </button>

            {/* PC 右侧栏折叠 */}
            <button
              onClick={() => setRightOpen((v) => !v)}
              className="hidden lg:flex option-press items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[12.5px] text-[var(--text-secondary)] cursor-pointer"
            >
              {rightOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
              <span>{rightOpen ? '收起侧栏' : '答题卡'}</span>
            </button>
          </div>
        </div>

        {/* 纤细平滑进度条 */}
        <div className="h-[3px] bg-[var(--bg-subtle)] w-full">
          <div
            className="h-full bg-[var(--brand)] transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* 主体 */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex gap-6 items-start">
        <div
          className="flex-1 min-w-0 max-w-3xl mx-auto w-full pb-24 lg:pb-8"
          onTouchStart={handleTouchStart}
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

          {/* 方向感知丝滑切题容器 */}
          <div
            key={`${currentQuestion.id}-${currentIndex}`}
            className={navDir === 'next' ? 'animate-q-next' : 'animate-q-prev'}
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
              键盘 A–E 选答案 · Enter / Space 下一题 · S 收藏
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

      {/* 手机 / 平板底部切题栏 */}
      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-30 safe-bottom bg-[var(--surface)]/94 backdrop-blur-lg border-t border-[var(--border)] px-4 py-2.5">
        <div className="flex items-center justify-between gap-3 max-w-xl mx-auto">
          <button
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="option-press flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] disabled:opacity-35 text-[13.5px] font-medium"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>上一题</span>
          </button>

          <span className="text-[12px] text-[var(--text-muted)]">左右滑丝滑切题</span>

          <button
            onClick={currentIndex === sessionQuestions.length - 1 ? closeSession : goNext}
            className="option-press flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[var(--brand)] text-white text-[13.5px] font-medium"
          >
            <span>{currentIndex === sessionQuestions.length - 1 ? '完成' : '下一题'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>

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
