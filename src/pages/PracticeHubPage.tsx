import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Shuffle,
  Eye,
  Filter,
  ChevronRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { CHAPTERS_META, formatChapterLabel, QUESTION_TYPE_LABELS } from '../data/chapters';
import type { QuestionType } from '../types/quiz';
import { SubjectSwitcher } from '../components/SubjectSwitcher';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const PracticeHubPage: React.FC = () => {
  const { questions, userData, startSession, activeSubject } = useAppState();
  const [selectedType, setSelectedType] = useState<QuestionType | 'all'>('all');
  const [dailyCount, setDailyCount] = useState<number>(15);

  // 统计可用题型
  const typeCounts = useMemo(() => {
    const map: Partial<Record<QuestionType, number>> = {};
    for (const q of questions) {
      map[q.type] = (map[q.type] || 0) + 1;
    }
    return map;
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    if (selectedType === 'all') return questions;
    return questions.filter((q) => q.type === selectedType);
  }, [questions, selectedType]);

  // 动态聚合当前科目的章节
  const chaptersWithStats = useMemo(() => {
    const subjectMetas = CHAPTERS_META.filter((c) => (c.subject || 'pathology') === activeSubject);
    const knownKeys = new Set(subjectMetas.map((c) => c.key));
    const extraKeys = Array.from(new Set(questions.map((q) => q.chapterKey))).filter((k) => !knownKeys.has(k));

    const metas = [
      ...subjectMetas,
      ...extraKeys.map((k) => ({
        key: k,
        subject: activeSubject,
        shortNo: '自定义',
        name: k,
        fullName: k,
        description: '用户导入的扩展章节',
        accentHue: '#3D6B59',
      })),
    ];

    return metas.map((ch) => {
      const chQs = filteredQuestions.filter((q) => q.chapterKey === ch.key);
      let done = 0;
      let att = 0;
      let cor = 0;
      for (const q of chQs) {
        const rec = userData.answeredMap[q.id];
        if (rec) {
          done++;
          att += rec.attempts;
          cor += rec.correctCount;
        }
      }
      const progress = chQs.length ? Math.round((done / chQs.length) * 100) : 0;
      const accuracy = att > 0 ? Math.round((cor / att) * 100) : null;
      return { ...ch, qs: chQs, done, progress, accuracy };
    });
  }, [filteredQuestions, questions, userData.answeredMap, activeSubject]);

  const launchRandom = (count: number) => {
    const pool = shuffle(filteredQuestions).slice(0, count).map((q) => q.id);
    startSession({
      title: `随机刷题 · ${pool.length} 题`,
      subtitle: selectedType === 'all' ? '全题型混合抽取' : `专项题型：${QUESTION_TYPE_LABELS[selectedType]}`,
      mode: 'daily',
      questionIds: pool,
      returnTab: 'practice',
    });
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* 顶部科目切换 */}
      <SubjectSwitcher />

      {/* 标题 */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-[25px] font-semibold tracking-tight text-[var(--text-primary)]">
            多模式刷题中心
          </h1>
          <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
            支持按章精练、碎片随机抽题与考前背题速记，当前题库共 {questions.length} 题
          </p>
        </div>
      </div>

      {/* 快捷模式卡片行：随机每日一练 + 考前背题模式 */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="paper-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--brand)] mb-1.5">
                <Shuffle className="w-3.5 h-3.5" />
                <span>碎片时间 · 每日一练</span>
              </div>
              <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">随机抽题速刷</h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                打乱顺序随机抽取题目，模拟考场思维跳转，避免死记位置。
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
              {[10, 15, 20].map((n) => (
                <button
                  key={n}
                  onClick={() => setDailyCount(n)}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer ${
                    dailyCount === n
                      ? 'bg-[var(--surface)] text-[var(--brand)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {n} 题
                </button>
              ))}
            </div>
            <button
              onClick={() => launchRandom(dailyCount)}
              className="option-press px-4 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium cursor-pointer"
            >
              立即抽取 {dailyCount} 题
            </button>
          </div>
        </div>

        <div className="paper-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--amber)] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>考前冲刺 · 极速记忆</span>
            </div>
            <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">全库背题模式</h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-1">
              直接高亮标准答案、自动标黄病理核心考点词并展开易混淆对比，适合考前通读。
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[12.5px] text-[var(--text-muted)]">
              当前筛选范围：{filteredQuestions.length} 题
            </span>
            <button
              onClick={() =>
                startSession({
                  title:
                    selectedType === 'all'
                      ? '全库背题模式'
                      : `背题模式 · ${QUESTION_TYPE_LABELS[selectedType]}`,
                  subtitle: '已直接展开标准答案与核心考点解析',
                  mode: 'recite',
                  questionIds: filteredQuestions.map((q) => q.id),
                  returnTab: 'practice',
                })
              }
              className="option-press flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--amber-soft)] hover:bg-[var(--amber)] text-[var(--amber)] hover:text-white border border-[var(--amber-border)] text-[13.5px] font-medium transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>进入背题模式</span>
            </button>
          </div>
        </div>
      </section>

      {/* 题型筛选胶囊栏 */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--text-secondary)]">
          <Filter className="w-3.5 h-3.5 text-[var(--brand)]" />
          <span>按题型筛选（同时作用于下方章节与随机抽题）</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType('all')}
            className={`option-press px-3.5 py-2 rounded-xl text-[13px] font-medium border cursor-pointer ${
              selectedType === 'all'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--brand-border)]'
            }`}
          >
            全部题型 ({questions.length})
          </button>
          {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((t) => {
            const count = typeCounts[t] || 0;
            if (count === 0) return null;
            return (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`option-press px-3.5 py-2 rounded-xl text-[13px] font-medium border cursor-pointer ${
                  selectedType === t
                    ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                    : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--brand-border)]'
                }`}
              >
                {QUESTION_TYPE_LABELS[t]} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* 章节顺序练习列表 */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--brand)]" />
            <span>章节顺序练习</span>
          </h2>
          <span className="text-[12.5px] text-[var(--text-muted)]">显示各章完成进度与历史正确率</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {chaptersWithStats.map((ch) => (
            <div
              key={ch.key}
              className="paper-card p-5 flex flex-col justify-between gap-4 hover:border-[var(--brand-border)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11.5px] font-semibold tracking-wide text-[var(--brand)] uppercase">
                      {ch.shortNo}
                    </span>
                    <h3 className="text-[16.5px] font-semibold text-[var(--text-primary)] mt-0.5">
                      {ch.name}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                      {ch.qs.length} 题
                    </span>
                    <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5">
                      {ch.accuracy !== null ? `正确率 ${ch.accuracy}%` : '暂未作答'}
                    </div>
                  </div>
                </div>
                <p className="text-[12.5px] text-[var(--text-secondary)] mt-2 line-clamp-2 leading-relaxed">
                  {ch.description}
                </p>

                {/* 进度条 */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11.5px] text-[var(--text-muted)] mb-1.5">
                    <span className="flex items-center gap-1">
                      {ch.progress === 100 && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand)]" />}
                      进度 {ch.done}/{ch.qs.length}
                    </span>
                    <span>{ch.progress}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--brand)] transition-all duration-500"
                      style={{ width: `${ch.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  disabled={!ch.qs.length}
                  onClick={() =>
                    startSession({
                      title: formatChapterLabel(ch),
                      subtitle:
                        selectedType === 'all'
                          ? `共 ${ch.qs.length} 题 · 顺序精练`
                          : `${QUESTION_TYPE_LABELS[selectedType]} · 共 ${ch.qs.length} 题`,
                      mode: 'practice',
                      questionIds: ch.qs.map((q) => q.id),
                      returnTab: 'practice',
                    })
                  }
                  className="option-press flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-[var(--brand-soft)] hover:bg-[var(--brand)] text-[var(--brand)] hover:text-white disabled:opacity-40 text-[13.5px] font-medium transition-colors cursor-pointer"
                >
                  <span>顺序刷题</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  disabled={!ch.qs.length}
                  onClick={() =>
                    startSession({
                      title: `背题 · ${ch.name}`,
                      subtitle: '考前速记模式：直接展示答案与考点解析',
                      mode: 'recite',
                      questionIds: ch.qs.map((q) => q.id),
                      returnTab: 'practice',
                    })
                  }
                  className="option-press py-2.5 px-3.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] disabled:opacity-40 text-[var(--text-secondary)] text-[13px] font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>背题</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
