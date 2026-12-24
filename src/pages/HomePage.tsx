import React, { useMemo } from 'react';
import {
  Sparkles,
  Flame,
  Target,
  Brain,
  ArrowRight,
  BookOpen,
  Shuffle,
  Eye,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { CHAPTERS_META, formatChapterLabel } from '../data/chapters';
import { Heatmap } from '../components/Heatmap';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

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
  } = useAppState();

  const stats = useMemo(() => {
    const total = questions.length;
    const answeredEntries = Object.entries(userData.answeredMap);
    const doneCount = answeredEntries.length;
    const totalAttempts = answeredEntries.reduce((s, [, v]) => s + v.attempts, 0);
    const totalCorrect = answeredEntries.reduce((s, [, v]) => s + v.correctCount, 0);
    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    // 各章薄弱度分析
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
    });

    const weakChapter =
      chapterRates
        .filter((c) => c.acc !== null && c.acc < 85)
        .sort((a, b) => (a.acc ?? 100) - (b.acc ?? 100))[0] ||
      chapterRates.sort((a, b) => a.done / Math.max(1, a.total) - b.done / Math.max(1, b.total))[0];

    return { total, doneCount, accuracy, chapterRates, weakChapter };
  }, [questions, userData.answeredMap]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 6) return '夜深了，注意护眼休息';
    if (h < 12) return '早安，开启今日病理精进';
    if (h < 18) return '午后时光，刷上几道巩固记忆';
    return '晚上好，睡前复习记忆最牢固';
  }, []);

  const handleDailyPractice = (count: number) => {
    // 优先抽取未做过与错题，不足再随机补足
    const unseen = shuffle(questions.filter((q) => !userData.answeredMap[q.id]));
    const others = shuffle(questions.filter((q) => userData.answeredMap[q.id]));
    const picked = [...unseen, ...others].slice(0, count).map((q) => q.id);
    startSession({
      title: `每日一练 · ${picked.length} 题`,
      subtitle: '优先推荐未做新题与薄弱知识点',
      mode: 'daily',
      questionIds: picked,
      returnTab: 'home',
    });
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* 顶部温润问候与主操作 */}
      <section className="paper-card p-6 sm:p-7 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full blur-3xl opacity-60"
          style={{ background: 'radial-gradient(circle, var(--aura-glow) 0%, transparent 72%)' }}
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-medium px-2.5 py-1 rounded-full bg-[var(--brand-soft)] text-[var(--brand)]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>病理学第 1–5 章 · 完整收录 {stats.total} 题</span>
            </div>
            <h1 className="text-[22px] sm:text-[26px] font-semibold tracking-tight text-[var(--text-primary)]">
              {greeting}
            </h1>
            <p className="text-[14px] text-[var(--text-secondary)]">
              已完成 {stats.doneCount} / {stats.total} 题 · 累计正确率{' '}
              <span className="font-semibold text-[var(--brand)]">
                {stats.doneCount ? `${stats.accuracy}%` : '待开启'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => handleDailyPractice(15)}
              className="option-press flex items-center gap-2 px-5 py-3 rounded-2xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[14.5px] font-medium cursor-pointer shadow-sm"
            >
              <Shuffle className="w-4 h-4" />
              <span>开始每日 15 题</span>
            </button>
            <button
              onClick={() => setActiveTab('practice')}
              className="option-press flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-primary)] text-[14px] font-medium cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[var(--brand)]" />
              <span>按章刷题</span>
            </button>
          </div>
        </div>
      </section>

      {/* 艾宾浩斯复习提醒卡片（有待复习错题时醒目但温润呈现） */}
      {dueReviewIds.length > 0 && (
        <section className="paper-card p-5 border-[var(--amber-border)] bg-[var(--amber-soft)]/55 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--amber)]/15 text-[var(--amber)] flex items-center justify-center shrink-0 mt-0.5">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                  艾宾浩斯遗忘曲线提醒
                </h2>
                <span className="text-[11.5px] font-semibold px-2 py-0.5 rounded-full bg-[var(--amber)]/18 text-[var(--amber)]">
                  今日待复习 {dueReviewIds.length} 题
                </span>
              </div>
              <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
                根据错题记忆节点智能推送，连续做对 2 次即可自动「斩掉」移出错题本。
              </p>
            </div>
          </div>
          <button
            onClick={() =>
              startSession({
                title: '艾宾浩斯 · 今日待复习错题',
                subtitle: `共 ${dueReviewIds.length} 道到期错题，连续做对 2 次自动斩题`,
                mode: 'wrong_redo',
                questionIds: dueReviewIds,
                returnTab: 'home',
              })
            }
            className="option-press shrink-0 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--amber)] text-white text-[13.5px] font-medium cursor-pointer"
          >
            <span>立即复习</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* 核心四宫格统计卡片 */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="paper-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--text-muted)] text-[12.5px]">
            <span>今日已刷题</span>
            <Target className="w-4 h-4 text-[var(--brand)]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[28px] font-semibold tracking-tight">{todayCount}</span>
            <span className="text-[12.5px] text-[var(--text-muted)]">题</span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--brand)] transition-all duration-500"
              style={{ width: `${Math.min(100, (todayCount / 20) * 100)}%` }}
            />
          </div>
          <div className="mt-1.5 text-[11.5px] text-[var(--text-muted)]">
            每日建议目标 20 题
          </div>
        </div>

        <div className="paper-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--text-muted)] text-[12.5px]">
            <span>连续打卡</span>
            <Flame className="w-4 h-4 text-[var(--amber)]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[28px] font-semibold tracking-tight">{streakDays}</span>
            <span className="text-[12.5px] text-[var(--text-muted)]">天</span>
          </div>
          <p className="mt-3 text-[12px] text-[var(--text-secondary)]">
            {streakDays > 0 ? '保持温柔的每日节奏' : '刷完第 1 题点亮今日'}
          </p>
        </div>

        <div className="paper-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--text-muted)] text-[12.5px]">
            <span>待攻克错题</span>
            <AlertTriangle className="w-4 h-4 text-[var(--danger)]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[28px] font-semibold tracking-tight text-[var(--danger)]">
              {activeWrongIds.length}
            </span>
            <span className="text-[12.5px] text-[var(--text-muted)]">题</span>
          </div>
          <button
            onClick={() => setActiveTab('review')}
            className="mt-3 text-[12px] font-medium text-[var(--brand)] hover:underline cursor-pointer"
          >
            前往错题本斩题 →
          </button>
        </div>

        <div className="paper-card p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--text-muted)] text-[12.5px]">
            <span>累计模拟考</span>
            <Clock className="w-4 h-4 text-[var(--brand)]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[28px] font-semibold tracking-tight">
              {userData.examHistory.length}
            </span>
            <span className="text-[12.5px] text-[var(--text-muted)]">场</span>
          </div>
          <button
            onClick={() => setActiveTab('exam')}
            className="mt-3 text-[12px] font-medium text-[var(--brand)] hover:underline cursor-pointer"
          >
            {userData.examHistory[0]
              ? `上次得分 ${userData.examHistory[0].score} 分 →`
              : '开启全真模拟测试 →'}
          </button>
        </div>
      </section>

      {/* 热力图 + 薄弱章节提示 */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="paper-card p-5 sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">学习热力图</h2>
              <p className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                记录每一天的刷题足迹，浅绿到深松石绿代表当日题量
              </p>
            </div>
          </div>
          <Heatmap dailyActivity={userData.dailyActivity} weeks={18} />
        </div>

        <div className="paper-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="text-[12px] font-medium text-[var(--amber)] mb-1.5">薄弱章节建议</div>
            <h2 className="text-[17px] font-semibold text-[var(--text-primary)] leading-snug">
              {formatChapterLabel(stats.weakChapter)}
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-2 leading-relaxed">
              {stats.weakChapter.description}
            </p>
            <div className="mt-4 flex items-center gap-4 text-[12.5px] text-[var(--text-muted)]">
              <span>
                已刷 {stats.weakChapter.done}/{stats.weakChapter.total}
              </span>
              <span>
                正确率：{stats.weakChapter.acc !== null ? `${stats.weakChapter.acc}%` : '暂未作答'}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                const ids = questions
                  .filter((q) => q.chapterKey === stats.weakChapter.key)
                  .map((q) => q.id);
                startSession({
                  title: formatChapterLabel(stats.weakChapter),
                  subtitle: '针对薄弱章节专项突破',
                  mode: 'practice',
                  questionIds: ids,
                  returnTab: 'home',
                });
              }}
              className="option-press flex-1 py-2.5 px-3 rounded-xl bg-[var(--brand-soft)] hover:bg-[var(--brand)] text-[var(--brand)] hover:text-white text-[13.5px] font-medium transition-colors cursor-pointer"
            >
              立即突破
            </button>
            <button
              onClick={() => {
                const ids = questions
                  .filter((q) => q.chapterKey === stats.weakChapter.key)
                  .map((q) => q.id);
                startSession({
                  title: `背题模式 · ${stats.weakChapter.name}`,
                  subtitle: '考前速记：直接高亮答案与核心考点解析',
                  mode: 'recite',
                  questionIds: ids,
                  returnTab: 'home',
                });
              }}
              className="option-press py-2.5 px-3.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)] text-[13px] font-medium flex items-center gap-1 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>背题</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
