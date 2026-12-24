import React, { useMemo, useState } from 'react';
import {
  Flame,
  Brain,
  ArrowRight,
  BookOpen,
  Shuffle,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  Play,
  Palmtree,
  CheckCircle2,
  FileClock,
} from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { CHAPTERS_META, formatChapterLabel } from '../data/chapters';
import { getCountdownDays } from '../services/storage';
import { Heatmap } from '../components/Heatmap';
import { SubjectSwitcher } from '../components/SubjectSwitcher';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** 极简圆环进度组件 */
const ProgressRing: React.FC<{ value: number; max: number; size?: number }> = ({
  value,
  max,
  size = 66,
}) => {
  const stroke = 6;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, max > 0 ? value / max : 0);
  const offset = circ * (1 - pct);

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--bg-subtle)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--brand)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[14px] font-semibold leading-none text-[var(--text-primary)]">
          {Math.round(pct * 100)}%
        </span>
      </div>
    </div>
  );
};

export const HomePage: React.FC = () => {
  const {
    questions,
    userData,
    todayCount,
    streakDays,
    dueReviewIds,
    activeWrongIds,
    startSession,
    setActiveTab,
    subjects,
    activeSubject,
  } = useAppState();

  const [heatmapOpen, setHeatmapOpen] = useState(true);

  const curSubject = subjects.find((s) => s.id === activeSubject) || subjects[0];
  const { holidayDate, holidayLabel, dailyGoal } = userData.preferences;
  const daysLeft = getCountdownDays(holidayDate);

  const stats = useMemo(() => {
    const total = questions.length;
    let doneCount = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;
    for (const q of questions) {
      const rec = userData.answeredMap[q.id];
      if (rec) {
        doneCount++;
        totalAttempts += rec.attempts;
        totalCorrect += rec.correctCount;
      }
    }
    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    const chapterRates = CHAPTERS_META.map((ch) => {
      const chQs = questions.filter((q) => q.chapterKey === ch.key);
      let att = 0;
      let cor = 0;
      let done = 0;
      for (const q of chQs) {
        const rec = userData.answeredMap[q.id];
        if (rec) {
          done++;
          att += rec.attempts;
          cor += rec.correctCount;
        }
      }
      const acc = att > 0 ? Math.round((cor / att) * 100) : null;
      return { ...ch, total: chQs.length, done, acc };
    }).filter((c) => c.total > 0);

    const weakChapter =
      chapterRates
        .filter((c) => c.acc !== null && c.acc < 85)
        .sort((a, b) => (a.acc ?? 100) - (b.acc ?? 100))[0] || chapterRates[0] || null;

    return { total, doneCount, accuracy, weakChapter };
  }, [questions, userData.answeredMap]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 6) return '夜深了，记得护眼早睡';
    if (h < 12) return '早安，轻盈开启今日刷题';
    if (h < 18) return '午后时光，刷上几题稳固记忆';
    return '晚上好，睡前过一遍最牢固';
  }, []);

  const handleDailyPractice = (count: number) => {
    const unseen = shuffle(questions.filter((q) => !userData.answeredMap[q.id]));
    const others = shuffle(questions.filter((q) => userData.answeredMap[q.id]));
    const picked = [...unseen, ...others].slice(0, count).map((q) => q.id);
    startSession({
      title: `${curSubject.shortName} · 每日一练 ${picked.length} 题`,
      subtitle: '优先抽取未做新题与薄弱考点',
      mode: 'daily',
      questionIds: picked,
      returnTab: 'home',
    });
  };

  const handleContinueLast = () => {
    const last = userData.lastSession;
    if (!last || !last.questionIds.length) {
      handleDailyPractice(15);
      return;
    }
    startSession({
      title: last.title,
      subtitle: last.subtitle || '从上次位置无缝继续',
      mode: last.mode,
      questionIds: last.questionIds,
      initialIndex: Math.min(last.currentIndex, last.questionIds.length - 1),
      returnTab: 'home',
    });
  };

  return (
    <div className="space-y-5 animate-slide-up">
      {/* 顶部横向可滑动：多科目切换胶囊 */}
      <SubjectSwitcher />

      {/* 顶部主视觉大卡：放假倒计时 + 继续上次练习 */}
      <section className="paper-card p-6 sm:p-7 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 -right-14 w-64 h-64 rounded-full blur-3xl opacity-65"
          style={{ background: 'radial-gradient(circle, var(--aura-glow) 0%, transparent 72%)' }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            {/* 放假倒计时胶囊（点击可去「我的」修改日期） */}
            <button
              onClick={() => setActiveTab('me')}
              className="option-press inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--brand-soft)] border border-[var(--brand-border)] text-[var(--brand)] text-[12.5px] font-medium cursor-pointer"
              title="点击前往设置自定义放假日期"
            >
              <Palmtree className="w-3.5 h-3.5" />
              <span>
                距离<strong>{holidayLabel}</strong>（{holidayDate.slice(5).replace('-', '月')}日）还有{' '}
                <strong className="text-[14px] mx-0.5">
                  {daysLeft > 0 ? daysLeft : 0}
                </strong>{' '}
                {daysLeft > 0 ? '天' : '天 · 假期愉快！'}
              </span>
            </button>

            <div>
              <h1 className="text-[22px] sm:text-[26px] font-semibold tracking-tight text-[var(--text-primary)]">
                {greeting}
              </h1>
              <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
                当前科目：<strong>{curSubject.name}</strong> · 已完成 {stats.doneCount} / {stats.total} 题 · 正确率{' '}
                <span className="font-semibold text-[var(--brand)]">
                  {stats.doneCount ? `${stats.accuracy}%` : '待开启'}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={handleContinueLast}
                className="option-press flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[14px] font-medium cursor-pointer shadow-xs"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{userData.lastSession ? '继续上次练习' : '开始今日 15 题'}</span>
              </button>
              <button
                onClick={() => handleDailyPractice(15)}
                className="option-press flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-primary)] text-[13.5px] font-medium cursor-pointer"
              >
                <Shuffle className="w-4 h-4 text-[var(--brand)]" />
                <span>随机 15 题</span>
              </button>
              <button
                onClick={() => setActiveTab('exam')}
                className="option-press hidden sm:flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)] text-[13.5px] font-medium cursor-pointer"
              >
                <FileClock className="w-4 h-4 text-[var(--brand)]" />
                <span>模拟测试</span>
              </button>
            </div>
          </div>

          {/* 右侧：今日目标圆环进度 */}
          <div className="flex items-center gap-4 px-5 py-4 rounded-2xl bg-[var(--bg)]/85 border border-[var(--border)] shrink-0">
            <ProgressRing value={todayCount} max={dailyGoal} />
            <div>
              <div className="text-[12px] text-[var(--text-muted)]">今日学习目标</div>
              <div className="text-[20px] font-semibold text-[var(--text-primary)] mt-0.5">
                {todayCount}{' '}
                <span className="text-[13px] font-normal text-[var(--text-muted)]">/ {dailyGoal} 题</span>
              </div>
              <div className="text-[11.5px] text-[var(--brand)] mt-1 flex items-center gap-1">
                {todayCount >= dailyGoal ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>今日目标已达成！</span>
                  </>
                ) : (
                  <span>再刷 {dailyGoal - todayCount} 题打卡完成</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 艾宾浩斯遗忘曲线提醒横幅 */}
      {dueReviewIds.length > 0 && (
        <section className="paper-card p-4 sm:p-5 border-[var(--amber-border)] bg-[var(--amber-soft)]/55 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--amber)]/16 text-[var(--amber)] flex items-center justify-center shrink-0">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                  艾宾浩斯今日待复习
                </h2>
                <span className="text-[11.5px] font-semibold px-2 py-0.5 rounded-full bg-[var(--amber)]/18 text-[var(--amber)]">
                  {dueReviewIds.length} 题
                </span>
              </div>
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                连续答对 2 次自动「斩掉」移出错题本
              </p>
            </div>
          </div>
          <button
            onClick={() =>
              startSession({
                title: '艾宾浩斯 · 今日待复习错题',
                subtitle: `共 ${dueReviewIds.length} 道到期错题`,
                mode: 'wrong_redo',
                questionIds: dueReviewIds,
                returnTab: 'home',
              })
            }
            className="option-press shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--amber)] text-white text-[13.5px] font-medium cursor-pointer"
          >
            <span>立即复习</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* 2×2 精致核心指标卡 */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="paper-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
            <span>连续打卡</span>
            <Flame className="w-4 h-4 text-[var(--amber)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[26px] font-semibold tracking-tight">{streakDays}</span>
            <span className="text-[12px] text-[var(--text-muted)]">天</span>
          </div>
          <div className="mt-1.5 text-[11.5px] text-[var(--text-secondary)]">
            {streakDays > 0 ? '温柔坚持中' : '答第 1 题点亮'}
          </div>
        </div>

        <div className="paper-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
            <span>待攻克错题</span>
            <AlertTriangle className="w-4 h-4 text-[var(--danger)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[26px] font-semibold tracking-tight text-[var(--danger)]">
              {activeWrongIds.length}
            </span>
            <span className="text-[12px] text-[var(--text-muted)]">题</span>
          </div>
          <button
            onClick={() => setActiveTab('review')}
            className="mt-1.5 text-[11.5px] font-medium text-[var(--brand)] hover:underline cursor-pointer"
          >
            去斩题 →
          </button>
        </div>

        <div className="paper-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
            <span>章节练习</span>
            <BookOpen className="w-4 h-4 text-[var(--brand)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[26px] font-semibold tracking-tight">{stats.doneCount}</span>
            <span className="text-[12px] text-[var(--text-muted)]">/ {stats.total}</span>
          </div>
          <button
            onClick={() => setActiveTab('practice')}
            className="mt-1.5 text-[11.5px] font-medium text-[var(--brand)] hover:underline cursor-pointer"
          >
            选章节 →
          </button>
        </div>

        <div className="paper-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
            <span>累计模拟考</span>
            <Clock className="w-4 h-4 text-[var(--brand)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[26px] font-semibold tracking-tight">{userData.examHistory.length}</span>
            <span className="text-[12px] text-[var(--text-muted)]">场</span>
          </div>
          <button
            onClick={() => setActiveTab('exam')}
            className="mt-1.5 text-[11.5px] font-medium text-[var(--brand)] hover:underline cursor-pointer"
          >
            {userData.examHistory[0] ? `上次 ${userData.examHistory[0].score} 分 →` : '开始组卷 →'}
          </button>
        </div>
      </section>

      {/* 可折叠学习热力图 + 薄弱章节 */}
      <section className="paper-card p-5 sm:p-6">
        <button
          onClick={() => setHeatmapOpen((v) => !v)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <h2 className="text-[15.5px] font-semibold text-[var(--text-primary)]">学习热力图</h2>
            <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
              {stats.weakChapter
                ? `薄弱提醒：${formatChapterLabel(stats.weakChapter)}`
                : '点滴积累，见证每天进步'}
            </p>
          </div>
          <span className="p-1.5 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            {heatmapOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {heatmapOpen && (
          <div className="mt-4 pt-4 border-t border-[var(--border)] animate-slide-up">
            <Heatmap dailyActivity={userData.dailyActivity} weeks={18} />
          </div>
        )}
      </section>
    </div>
  );
};
