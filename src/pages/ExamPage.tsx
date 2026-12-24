import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileClock,
  Play,
  Timer,
  Send,
  ChevronLeft,
  ChevronRight,
  Flag,
  RotateCcw,
  Award,
  CheckCircle2,
  XCircle,
  Grid3X3,
  History,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { CHAPTERS_META, formatChapterLabel, getChapterMeta, QUESTION_TYPE_LABELS } from '../data/chapters';
import { SubjectSwitcher } from '../components/SubjectSwitcher';
import type { ExamResult, Question, QuestionType } from '../types/quiz';
import { QuestionCard, type QuestionAnswerState } from '../components/QuestionCard';
import { AnswerSheetPanel } from '../components/AnswerSheetPanel';
import { StructuredExplanation } from '../components/StructuredExplanation';
import { gradeBlankAnswers, gradeObjectiveQuestion } from '../services/storage';

const EMPTY_STATE: QuestionAnswerState = {
  submitted: false,
  isCorrect: null,
  selectedIndices: [],
  blankInputs: [],
  revealedSubjective: false,
};

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function formatClock(sec: number): string {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ExamPage: React.FC = () => {
  const { questions, userData, recordAnswer, saveExamResult, startSession, showToast, activeSubject } = useAppState();

  const subjectChapters = useMemo(
    () => CHAPTERS_META.filter((c) => (c.subject || 'pathology') === activeSubject),
    [activeSubject]
  );

  // 阶段：setup 组卷 -> running 考场 -> report 成绩单
  const [stage, setStage] = useState<'setup' | 'running' | 'report'>('setup');

  // 组卷配置
  const [selectedChapters, setSelectedChapters] = useState<string[]>(() =>
    CHAPTERS_META.filter((c) => (c.subject || 'pathology') === 'pathology').map((c) => c.key)
  );

  // 切换科目时自动选中该科目的全部章节
  useEffect(() => {
    setSelectedChapters(subjectChapters.map((c) => c.key));
  }, [subjectChapters]);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(['single', 'multiple', 'blank']);
  const [targetCount, setTargetCount] = useState<number>(20);
  const [timeLimitMin, setTimeLimitMin] = useState<number>(25);

  // 考试进行态
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [examDir, setExamDir] = useState<'next' | 'prev' | 'none'>('none');
  const [states, setStates] = useState<Record<string, QuestionAnswerState>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [remainingSec, setRemainingSec] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [rightOpen, setRightOpen] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // 报告态
  const [latestReport, setLatestReport] = useState<ExamResult | null>(null);
  const [showDetailedReview, setShowDetailedReview] = useState(false);

  const matchingPool = useMemo(() => {
    return questions.filter(
      (q) => selectedChapters.includes(q.chapterKey) && selectedTypes.includes(q.type)
    );
  }, [questions, selectedChapters, selectedTypes]);

  const toggleChapter = (key: string) => {
    setSelectedChapters((prev) =>
      prev.includes(key) ? (prev.length > 1 ? prev.filter((x) => x !== key) : prev) : [...prev, key]
    );
  };

  const toggleType = (t: QuestionType) => {
    setSelectedTypes((prev) =>
      prev.includes(t) ? (prev.length > 1 ? prev.filter((x) => x !== t) : prev) : [...prev, t]
    );
  };

  const handleStartExam = () => {
    if (!matchingPool.length) {
      showToast('当前勾选的章节和题型下暂无题目', 'amber');
      return;
    }
    const picked = shuffle(matchingPool).slice(0, Math.min(targetCount, matchingPool.length));
    setExamQuestions(picked);
    setCurrentIndex(0);
    setExamDir('none');
    setStates({});
    setFlaggedIds(new Set());
    setRemainingSec(timeLimitMin * 60);
    setStartedAt(Date.now());
    setLatestReport(null);
    setShowDetailedReview(false);
    setStage('running');
  };

  const submitExam = useCallback(() => {
    const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    let correctCount = 0;
    const wrongQuestionIds: string[] = [];
    const chapterStats: Record<string, { total: number; correct: number }> = {};

    const gradedStates: Record<string, QuestionAnswerState> = {};

    for (const q of examQuestions) {
      const st = states[q.id] || EMPTY_STATE;
      let isCorrect = false;

      if (q.type === 'single' || q.type === 'multiple' || q.type === 'boolean') {
        isCorrect = st.selectedIndices.length > 0 && gradeObjectiveQuestion(q, st.selectedIndices);
      } else if (q.type === 'blank') {
        isCorrect = gradeBlankAnswers(q, st.blankInputs).allCorrect;
      } else {
        isCorrect = Boolean(st.isCorrect);
      }

      gradedStates[q.id] = { ...st, submitted: true, isCorrect };
      recordAnswer(q.id, isCorrect);

      if (!chapterStats[q.chapterKey]) {
        chapterStats[q.chapterKey] = { total: 0, correct: 0 };
      }
      chapterStats[q.chapterKey].total += 1;

      if (isCorrect) {
        correctCount += 1;
        chapterStats[q.chapterKey].correct += 1;
      } else {
        wrongQuestionIds.push(q.id);
      }
    }

    const score = examQuestions.length ? Math.round((correctCount / examQuestions.length) * 100) : 0;
    const result: ExamResult = {
      id: `exam_${Date.now()}`,
      createdAt: Date.now(),
      durationSec,
      timeLimitMin,
      totalQuestions: examQuestions.length,
      correctCount,
      score,
      questionIds: examQuestions.map((q) => q.id),
      wrongQuestionIds,
      chapterStats,
    };

    setStates(gradedStates);
    setLatestReport(result);
    saveExamResult(result);
    setStage('report');
  }, [examQuestions, states, startedAt, timeLimitMin, recordAnswer, saveExamResult]);

  // 考试倒计时
  useEffect(() => {
    if (stage !== 'running') return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, submitExam]);

  // 考场快捷键
  useEffect(() => {
    if (stage !== 'running') return;
    const curQ = examQuestions[currentIndex];
    if (!curQ) return;

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft') {
        setExamDir('prev');
        setCurrentIndex((i) => Math.max(0, i - 1));
      }
      if (e.key === 'ArrowRight') {
        setExamDir('next');
        setCurrentIndex((i) => Math.min(examQuestions.length - 1, i + 1));
      }
      if (k === 'f') {
        setFlaggedIds((prev) => {
          const next = new Set(prev);
          if (next.has(curQ.id)) next.delete(curQ.id);
          else next.add(curQ.id);
          return next;
        });
      }
      const optMap: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, e: 4, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 };
      if (k in optMap && (curQ.type === 'single' || curQ.type === 'multiple' || curQ.type === 'boolean')) {
        const idx = optMap[k];
        const max = curQ.type === 'boolean' ? 2 : curQ.options?.length || 0;
        if (idx < max) {
          const st = states[curQ.id] || EMPTY_STATE;
          if (curQ.type === 'multiple') {
            const exists = st.selectedIndices.includes(idx);
            const nextSel = exists
              ? st.selectedIndices.filter((x) => x !== idx)
              : [...st.selectedIndices, idx].sort((a, b) => a - b);
            setStates((prev) => ({ ...prev, [curQ.id]: { ...st, selectedIndices: nextSel } }));
          } else {
            setStates((prev) => ({ ...prev, [curQ.id]: { ...st, selectedIndices: [idx] } }));
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, examQuestions, currentIndex, states]);

  // =================== STAGE 1: 自定义组卷 ===================
  if (stage === 'setup') {
    const availTypes = (Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).filter((t) =>
      questions.some((q) => q.type === t)
    );

    return (
      <div className="space-y-6 animate-slide-up">
        <SubjectSwitcher />
        <div>
          <h1 className="text-[22px] sm:text-[25px] font-semibold tracking-tight">全真模拟测试</h1>
          <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
            自定义考察范围、题型与时长，体验沉浸式无提示考场与考后章节复盘
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* 左侧：组卷参数 */}
          <div className="paper-card p-5 sm:p-6 lg:col-span-2 space-y-6">
            {/* 选择章节 */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[14px] font-semibold text-[var(--text-primary)]">1. 选择考察章节</span>
                <button
                  onClick={() => setSelectedChapters(subjectChapters.map((c) => c.key))}
                  className="text-[12px] text-[var(--brand)] hover:underline cursor-pointer"
                >
                  全选章节
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {subjectChapters.map((ch) => {
                  const active = selectedChapters.includes(ch.key);
                  return (
                    <button
                      key={ch.key}
                      onClick={() => toggleChapter(ch.key)}
                      className={`option-press text-left px-3.5 py-2.5 rounded-xl border text-[13.5px] flex items-center justify-between cursor-pointer ${
                        active
                          ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand)] font-medium'
                          : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="truncate">
                        {formatChapterLabel(ch)}
                      </span>
                      {active && <CheckCircle2 className="w-4 h-4 shrink-0 ml-2" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 选择题型 */}
            <div>
              <div className="text-[14px] font-semibold text-[var(--text-primary)] mb-2.5">2. 勾选试卷题型</div>
              <div className="flex flex-wrap gap-2">
                {availTypes.map((t) => {
                  const active = selectedTypes.includes(t);
                  return (
                    <button
                      key={t}
                      onClick={() => toggleType(t)}
                      className={`option-press px-3.5 py-2 rounded-xl border text-[13px] font-medium cursor-pointer ${
                        active
                          ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                          : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {QUESTION_TYPE_LABELS[t]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 题量与倒计时 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <div>
                <div className="text-[14px] font-semibold text-[var(--text-primary)] mb-2.5">
                  3. 抽题数量（题池共 {matchingPool.length} 题）
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[10, 20, 30, 50].map((n) => (
                    <button
                      key={n}
                      onClick={() => setTargetCount(n)}
                      className={`option-press py-2 rounded-xl border text-[13.5px] font-medium cursor-pointer ${
                        targetCount === n
                          ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand)]'
                          : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {n} 题
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[14px] font-semibold text-[var(--text-primary)] mb-2.5">4. 考试倒计时</div>
                <div className="grid grid-cols-4 gap-2">
                  {[15, 25, 45, 60].map((m) => (
                    <button
                      key={m}
                      onClick={() => setTimeLimitMin(m)}
                      className={`option-press py-2 rounded-xl border text-[13.5px] font-medium cursor-pointer ${
                        timeLimitMin === m
                          ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand)]'
                          : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {m} 分
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-[13px] text-[var(--text-secondary)]">
                本次将生成{' '}
                <strong className="text-[var(--text-primary)]">
                  {Math.min(targetCount, matchingPool.length)} 道题
                </strong>
                ，限时 <strong className="text-[var(--text-primary)]">{timeLimitMin} 分钟</strong>
              </div>
              <button
                onClick={handleStartExam}
                disabled={!matchingPool.length}
                className="option-press flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-40 text-white text-[14.5px] font-medium cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>生成试卷并进入考场</span>
              </button>
            </div>
          </div>

          {/* 右侧：历史模考成绩记录 */}
          <div className="paper-card p-5 sm:p-6 flex flex-col">
            <div className="flex items-center gap-2 text-[15px] font-semibold mb-4">
              <History className="w-4 h-4 text-[var(--brand)]" />
              <span>近期模考记录</span>
            </div>
            {userData.examHistory.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-[var(--text-muted)]">
                <FileClock className="w-9 h-9 opacity-40 mb-2.5" />
                <p className="text-[13.5px]">还没有模拟考试记录</p>
                <p className="text-[12px] mt-1">完成首场测试即可生成章节对比分析</p>
              </div>
            ) : (
              <div className="space-y-2.5 overflow-y-auto max-h-[380px]">
                {userData.examHistory.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                        {ex.correctCount} / {ex.totalQuestions} 题正确
                      </div>
                      <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5">
                        {new Date(ex.createdAt).toLocaleDateString()} · 用时 {formatClock(ex.durationSec)}
                      </div>
                    </div>
                    <div
                      className={`text-[18px] font-bold ${
                        ex.score >= 80
                          ? 'text-[var(--brand)]'
                          : ex.score >= 60
                            ? 'text-[var(--amber)]'
                            : 'text-[var(--danger)]'
                      }`}
                    >
                      {ex.score}
                      <span className="text-[11px] font-normal ml-0.5">分</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =================== STAGE 2: 沉浸式考场 ===================
  if (stage === 'running') {
    const curQ = examQuestions[currentIndex];
    const curSt = states[curQ.id] || EMPTY_STATE;
    const isLowTime = remainingSec <= 180;

    return (
      <div className="space-y-5 animate-slide-up">
        {/* 考场顶部状态栏 */}
        <div className="paper-card px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-2 z-20">
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-[14.5px] font-semibold ${
                isLowTime
                  ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                  : 'bg-[var(--brand-soft)] text-[var(--brand)]'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span>{formatClock(remainingSec)}</span>
            </div>
            <span className="text-[13.5px] text-[var(--text-secondary)]">
              第 <strong>{currentIndex + 1}</strong> / {examQuestions.length} 题
            </span>
            {flaggedIds.size > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[12px] px-2.5 py-1 rounded-full bg-[var(--amber-soft)] text-[var(--amber)]">
                <Flag className="w-3 h-3" />
                不确定 {flaggedIds.size}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileSheetOpen(true)}
              className="lg:hidden option-press flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[12.5px]"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>答题卡</span>
            </button>
            <button
              onClick={() => setRightOpen((v) => !v)}
              className="hidden lg:flex option-press items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[12.5px] text-[var(--text-secondary)] cursor-pointer"
            >
              {rightOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
              <span>答题卡</span>
            </button>
            <button
              onClick={submitExam}
              className="option-press flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>交卷评分</span>
            </button>
          </div>
        </div>

        <div className="flex gap-6 items-start">
          <div className="flex-1 min-w-0 space-y-4 overflow-x-hidden">
            <div
              key={`${curQ.id}-${currentIndex}`}
              className={examDir === 'next' ? 'animate-q-next' : examDir === 'prev' ? 'animate-q-prev' : ''}
            >
              <QuestionCard
                question={curQ}
                index={currentIndex}
                total={examQuestions.length}
                mode="exam"
                answerState={curSt}
                onUpdateState={(next) => setStates((prev) => ({ ...prev, [curQ.id]: next }))}
                flagged={flaggedIds.has(curQ.id)}
                onToggleFlag={() =>
                  setFlaggedIds((prev) => {
                    const next = new Set(prev);
                    if (next.has(curQ.id)) next.delete(curQ.id);
                    else next.add(curQ.id);
                    return next;
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => {
                  setExamDir('prev');
                  setCurrentIndex((i) => Math.max(0, i - 1));
                }}
                disabled={currentIndex === 0}
                className="option-press flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] disabled:opacity-40 text-[13.5px] font-medium cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>上一题</span>
              </button>

              {currentIndex < examQuestions.length - 1 ? (
                <button
                  onClick={() => {
                    setExamDir('next');
                    setCurrentIndex((i) => i + 1);
                  }}
                  className="option-press flex items-center gap-1 px-5 py-2.5 rounded-xl bg-[var(--brand)] text-white text-[13.5px] font-medium cursor-pointer"
                >
                  <span>下一题</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={submitExam}
                  className="option-press flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--brand)] text-white text-[13.5px] font-medium cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>提交试卷</span>
                </button>
              )}
            </div>
          </div>

          {rightOpen && (
            <aside className="hidden lg:block w-76 shrink-0 paper-card p-5 sticky top-20">
              <AnswerSheetPanel
                questions={examQuestions}
                currentIndex={currentIndex}
                states={states}
                flaggedIds={flaggedIds}
                isExam
                onJump={setCurrentIndex}
              />
            </aside>
          )}
        </div>

        {mobileSheetOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
            onClick={() => setMobileSheetOpen(false)}
          >
            <div
              className="w-full max-h-[75vh] rounded-t-3xl bg-[var(--surface)] p-5 overflow-y-auto safe-bottom"
              onClick={(e) => e.stopPropagation()}
            >
              <AnswerSheetPanel
                questions={examQuestions}
                currentIndex={currentIndex}
                states={states}
                flaggedIds={flaggedIds}
                isExam
                onJump={setCurrentIndex}
                onCloseMobile={() => setMobileSheetOpen(false)}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // =================== STAGE 3: 高颜值考后复盘成绩单 ===================
  if (!latestReport) return null;

  return (
    <div className="space-y-6 animate-slide-up">
      <section className="paper-card p-6 sm:p-8 text-center relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full blur-3xl opacity-55"
          style={{ background: 'radial-gradient(circle, var(--aura-glow) 0%, transparent 72%)' }}
        />
        <div className="relative flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center mb-3">
            <Award className="w-6 h-6" />
          </div>
          <div className="text-[13px] font-medium text-[var(--text-muted)]">全真模拟测试成绩单</div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[48px] font-bold tracking-tight text-[var(--brand)]">
              {latestReport.score}
            </span>
            <span className="text-[16px] text-[var(--text-muted)]">/ 100 分</span>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-4 sm:gap-8 text-[13.5px] text-[var(--text-secondary)]">
            <span>
              答对 <strong className="text-[var(--brand)]">{latestReport.correctCount}</strong> /{' '}
              {latestReport.totalQuestions} 题
            </span>
            <span>
              错题 <strong className="text-[var(--danger)]">{latestReport.wrongQuestionIds.length}</strong> 题
            </span>
            <span>
              用时 <strong className="text-[var(--text-primary)]">{formatClock(latestReport.durationSec)}</strong>
            </span>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {latestReport.wrongQuestionIds.length > 0 && (
              <button
                onClick={() =>
                  startSession({
                    title: '本卷错题重做',
                    subtitle: `针对本次模拟考答错的 ${latestReport.wrongQuestionIds.length} 道题即时复盘`,
                    mode: 'wrong_redo',
                    questionIds: latestReport.wrongQuestionIds,
                    returnTab: 'exam',
                  })
                }
                className="option-press flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--danger)] text-white text-[14px] font-medium cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>一键重做本卷错题 ({latestReport.wrongQuestionIds.length})</span>
              </button>
            )}
            <button
              onClick={() => setShowDetailedReview((v) => !v)}
              className="option-press px-5 py-2.5 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] text-[14px] font-medium cursor-pointer"
            >
              {showDetailedReview ? '收起逐题解析' : '查看逐题解析'}
            </button>
            <button
              onClick={() => setStage('setup')}
              className="option-press px-5 py-2.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text-primary)] text-[14px] font-medium cursor-pointer"
            >
              再组一套新卷
            </button>
          </div>
        </div>
      </section>

      {/* 各章节正确率横向对比图 */}
      <section className="paper-card p-5 sm:p-6">
        <h2 className="text-[16px] font-semibold mb-4">各章节掌握度对比</h2>
        <div className="space-y-3.5">
          {Object.entries(latestReport.chapterStats).map(([chKey, stat]) => {
            const meta = getChapterMeta(chKey);
            const pct = Math.round((stat.correct / stat.total) * 100);
            return (
              <div key={chKey} className="space-y-1.5">
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="font-medium text-[var(--text-primary)]">
                    {formatChapterLabel(meta)}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {stat.correct}/{stat.total} 题 ·{' '}
                    <strong className={pct >= 80 ? 'text-[var(--brand)]' : pct >= 60 ? 'text-[var(--amber)]' : 'text-[var(--danger)]'}>
                      {pct}%
                    </strong>
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      backgroundColor:
                        pct >= 80 ? 'var(--brand)' : pct >= 60 ? 'var(--amber)' : 'var(--danger)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 逐题展开解析 */}
      {showDetailedReview && (
        <section className="space-y-4">
          {examQuestions.map((q, idx) => {
            const st = states[q.id];
            const ok = Boolean(st?.isCorrect);
            return (
              <div key={q.id} className="paper-card p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[12.5px] font-semibold text-[var(--text-muted)]">
                    第 {idx + 1} 题 · {QUESTION_TYPE_LABELS[q.type]}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                      ok
                        ? 'bg-[var(--brand-soft)] text-[var(--brand)]'
                        : 'bg-[var(--danger-soft)] text-[var(--danger)]'
                    }`}
                  >
                    {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {ok ? '回答正确' : '回答错误'}
                  </span>
                </div>
                <div className="text-[15.5px] font-medium text-[var(--text-primary)] mb-3">
                  {q.question}
                </div>
                <StructuredExplanation question={q} compact />
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
