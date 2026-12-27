import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Scissors,
  Star,
  Tag,
  Plus,
  RotateCcw,
  CheckCircle2,
  Play,
  Trash2,
} from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { CHAPTERS_META, formatChapterLabel, getChapterMeta, QUESTION_TYPE_LABELS } from '../data/chapters';
import { SubjectSwitcher } from '../components/SubjectSwitcher';

export const ReviewPage: React.FC = () => {
  const {
    questionMap,
    userData,
    activeWrongIds,
    masteredWrongIds,
    dueReviewIds,
    startSession,
    cutWrongQuestion,
    restoreWrongQuestion,
    toggleFavorite,
    addCustomTag,
    activeSubject,
  } = useAppState();

  const subjectChapters = useMemo(
    () => CHAPTERS_META.filter((c) => (c.subject || 'pathology') === activeSubject),
    [activeSubject]
  );

  const [subTab, setSubTab] = useState<'wrong' | 'mastered' | 'favorites'>('wrong');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [newTagText, setNewTagText] = useState('');

  // 切换科目时自动重置章节筛选，防止筛选残留
  useEffect(() => {
    setChapterFilter('all');
  }, [activeSubject]);

  const subjectActiveWrongIds = useMemo(
    () =>
      activeWrongIds.filter((id) => {
        const q = questionMap.get(id);
        return q && (q.subject || 'pathology') === activeSubject;
      }),
    [activeWrongIds, questionMap, activeSubject]
  );

  const subjectMasteredWrongIds = useMemo(
    () =>
      masteredWrongIds.filter((id) => {
        const q = questionMap.get(id);
        return q && (q.subject || 'pathology') === activeSubject;
      }),
    [masteredWrongIds, questionMap, activeSubject]
  );

  const subjectFavList = useMemo(() => {
    return Object.values(userData.favorites)
      .filter((f) => {
        const q = questionMap.get(f.questionId);
        return q && (q.subject || 'pathology') === activeSubject;
      })
      .sort((a, b) => b.addedAt - a.addedAt);
  }, [userData.favorites, questionMap, activeSubject]);

  const filteredWrong = useMemo(() => {
    const base = subTab === 'wrong' ? subjectActiveWrongIds : subjectMasteredWrongIds;
    return base
      .map((id) => questionMap.get(id)!)
      .filter((q) => (chapterFilter === 'all' ? true : q.chapterKey === chapterFilter));
  }, [subTab, subjectActiveWrongIds, subjectMasteredWrongIds, questionMap, chapterFilter]);

  const filteredFavorites = useMemo(() => {
    return subjectFavList
      .filter((f) => (tagFilter === 'all' ? true : f.tags.includes(tagFilter)))
      .map((f) => ({ fav: f, q: questionMap.get(f.questionId)! }))
      .filter((item) => (chapterFilter === 'all' ? true : item.q.chapterKey === chapterFilter));
  }, [subjectFavList, tagFilter, chapterFilter, questionMap]);

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagText.trim()) return;
    addCustomTag(newTagText);
    setNewTagText('');
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <SubjectSwitcher />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-[25px] font-semibold tracking-tight">智能错题本与收藏夹</h1>
          <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
            做错自动归集 · 连续做对 2 次自动触发「斩题」移出错题本 · 支持标签分类
          </p>
        </div>
        {subTab === 'wrong' && filteredWrong.length > 0 && (
          <button
            onClick={() =>
              startSession({
                title: '错题攻坚重做',
                subtitle: `共 ${filteredWrong.length} 题 · 连续做对 2 次自动斩掉`,
                mode: 'wrong_redo',
                questionIds: filteredWrong.map((q) => q.id),
                returnTab: 'review',
              })
            }
            className="option-press inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--danger)] text-white text-[14px] font-medium cursor-pointer shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>重做当前错题 ({filteredWrong.length})</span>
          </button>
        )}
        {subTab === 'favorites' && filteredFavorites.length > 0 && (
          <button
            onClick={() =>
              startSession({
                title: tagFilter === 'all' ? '收藏夹专项练习' : `收藏标签 · #${tagFilter}`,
                subtitle: `共 ${filteredFavorites.length} 道精选收藏题`,
                mode: 'practice',
                questionIds: filteredFavorites.map((x) => x.q.id),
                returnTab: 'review',
              })
            }
            className="option-press inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--brand)] text-white text-[14px] font-medium cursor-pointer shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>刷收藏题 ({filteredFavorites.length})</span>
          </button>
        )}
      </div>

      {/* 顶部三页签等宽分段控件（适配手机窄屏不溢出） */}
      <div className="grid grid-cols-3 gap-1 w-full sm:w-auto sm:inline-grid p-1 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
        <button
          onClick={() => setSubTab('wrong')}
          className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl text-[12.5px] sm:text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'wrong'
              ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">待攻克</span>
          <span className="hidden sm:inline">待攻克错题</span>
          <span className="text-[11px] opacity-85 tabular-nums">({subjectActiveWrongIds.length})</span>
        </button>
        <button
          onClick={() => setSubTab('mastered')}
          className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl text-[12.5px] sm:text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'mastered'
              ? 'bg-[var(--brand-soft)] text-[var(--brand)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Scissors className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">已斩题</span>
          <span className="hidden sm:inline">已斩错题</span>
          <span className="text-[11px] opacity-85 tabular-nums">({subjectMasteredWrongIds.length})</span>
        </button>
        <button
          onClick={() => setSubTab('favorites')}
          className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl text-[12.5px] sm:text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'favorites'
              ? 'bg-[var(--amber-soft)] text-[var(--amber)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">收藏夹</span>
          <span className="hidden sm:inline">收藏与标签</span>
          <span className="text-[11px] opacity-85 tabular-nums">({subjectFavList.length})</span>
        </button>
      </div>

      {/* 章节过滤条 */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setChapterFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-[12.5px] font-medium border cursor-pointer ${
            chapterFilter === 'all'
              ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
              : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)]'
          }`}
        >
          全部章节
        </button>
        {subjectChapters.map((ch) => (
          <button
            key={ch.key}
            onClick={() => setChapterFilter(ch.key)}
            className={`px-3 py-1.5 rounded-xl text-[12.5px] font-medium border cursor-pointer ${
              chapterFilter === ch.key
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)]'
            }`}
          >
            {formatChapterLabel(ch)}
          </button>
        ))}
      </div>

      {/* 收藏夹自定义标签筛选与新增 */}
      {subTab === 'favorites' && (
        <div className="paper-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-[var(--amber)] mr-1" />
            <button
              onClick={() => setTagFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[12px] font-medium cursor-pointer ${
                tagFilter === 'all'
                  ? 'bg-[var(--amber)] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              全部标签
            </button>
            {userData.customTags.map((t) => (
              <button
                key={t}
                onClick={() => setTagFilter(t)}
                className={`px-2.5 py-1 rounded-lg text-[12px] font-medium cursor-pointer ${
                  tagFilter === t
                    ? 'bg-[var(--amber)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                #{t}
              </button>
            ))}
          </div>
          <form onSubmit={handleAddTag} className="flex items-center gap-1.5 shrink-0">
            <input
              type="text"
              value={newTagText}
              onChange={(e) => setNewTagText(e.target.value)}
              placeholder="新增标签..."
              className="w-32 px-2.5 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[12.5px] outline-none focus:border-[var(--brand)]"
            />
            <button
              type="submit"
              className="p-1.5 rounded-xl bg-[var(--brand-soft)] text-[var(--brand)] hover:bg-[var(--brand)] hover:text-white transition-colors cursor-pointer"
              title="添加自定义标签"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* 列表内容 */}
      {subTab !== 'favorites' ? (
        filteredWrong.length === 0 ? (
          <div className="paper-card p-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-[var(--brand)] mx-auto opacity-75" />
            <div className="text-[15.5px] font-semibold text-[var(--text-primary)]">
              {subTab === 'wrong' ? '太棒了，当前没有待攻克错题' : '还没有已斩掉的错题'}
            </div>
            <p className="text-[13px] text-[var(--text-secondary)]">
              {subTab === 'wrong'
                ? '去刷题中心挑战新题目，或查看已斩错题巩固记忆。'
                : '每当错题连续答对 2 次，就会自动收获到这里。'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredWrong.map((q, idx) => {
              const rec = userData.wrongBook[q.id];
              const isDue = dueReviewIds.includes(q.id);
              const ch = getChapterMeta(q.chapterKey);
              return (
                <div
                  key={q.id}
                  className="paper-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--brand-border)]"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-medium">
                        {QUESTION_TYPE_LABELS[q.type]}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {formatChapterLabel(ch)}
                      </span>
                      {subTab === 'wrong' && (
                        <span className="px-2 py-0.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger)] font-medium">
                          错 {rec.wrongCount} 次 · 连对 {rec.consecutiveCorrect}/2 斩
                        </span>
                      )}
                      {subTab === 'wrong' && isDue && (
                        <span className="px-2 py-0.5 rounded-full bg-[var(--amber-soft)] text-[var(--amber)] font-semibold">
                          艾宾浩斯建议今日复习
                        </span>
                      )}
                    </div>
                    <p className="text-[14.5px] font-medium text-[var(--text-primary)] leading-relaxed line-clamp-2">
                      {q.question}
                    </p>
                    {userData.notes[q.id] && (
                      <p className="text-[12px] text-[var(--brand)] truncate">
                        笔记：{userData.notes[q.id]}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        startSession({
                          title: subTab === 'wrong' ? '错题攻坚' : '已斩错题回顾',
                          mode: 'wrong_redo',
                          questionIds: filteredWrong.map((x) => x.id),
                          initialIndex: idx,
                          returnTab: 'review',
                        })
                      }
                      className="option-press px-3.5 py-2 rounded-xl bg-[var(--brand-soft)] hover:bg-[var(--brand)] text-[var(--brand)] hover:text-white text-[13px] font-medium transition-colors cursor-pointer"
                    >
                      去重做
                    </button>
                    {subTab === 'wrong' ? (
                      <button
                        onClick={() => cutWrongQuestion(q.id)}
                        className="option-press flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)] text-[12.5px] cursor-pointer"
                        title="手动斩题"
                      >
                        <Scissors className="w-3.5 h-3.5" />
                        <span>斩掉</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => restoreWrongQuestion(q.id)}
                        className="option-press flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)] text-[12.5px] cursor-pointer"
                        title="移回错题本"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>恢复</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredFavorites.length === 0 ? (
        <div className="paper-card p-12 text-center space-y-2">
          <Star className="w-10 h-10 text-[var(--amber)] mx-auto opacity-65" />
          <div className="text-[15.5px] font-semibold">收藏夹暂时为空</div>
          <p className="text-[13px] text-[var(--text-secondary)]">
            刷题时点击右上角星标（或按键盘 S 键）即可收藏重点难题并打标签。
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFavorites.map(({ fav, q }, idx) => {
            const ch = getChapterMeta(q.chapterKey);
            return (
              <div
                key={q.id}
                className="paper-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-medium">
                      {QUESTION_TYPE_LABELS[q.type]}
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {ch.shortNo} · {ch.name}
                    </span>
                    {fav.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-[var(--amber-soft)] text-[var(--amber)] font-medium"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                  <p className="text-[14.5px] font-medium text-[var(--text-primary)] leading-relaxed line-clamp-2">
                    {q.question}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() =>
                      startSession({
                        title: '收藏题目复习',
                        mode: 'practice',
                        questionIds: filteredFavorites.map((x) => x.q.id),
                        initialIndex: idx,
                        returnTab: 'review',
                      })
                    }
                    className="option-press px-3.5 py-2 rounded-xl bg-[var(--brand-soft)] hover:bg-[var(--brand)] text-[var(--brand)] hover:text-white text-[13px] font-medium transition-colors cursor-pointer"
                  >
                    打开练习
                  </button>
                  <button
                    onClick={() => toggleFavorite(q.id)}
                    className="option-press p-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--danger-soft)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                    title="移出收藏夹"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
