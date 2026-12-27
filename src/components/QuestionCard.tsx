import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  X,
  Star,
  Flag,
  Eye,
  Scissors,
  Tag,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { Question } from '../types/quiz';
import { formatChapterLabel, getChapterMeta, QUESTION_TYPE_LABELS } from '../data/chapters';
import { gradeBlankAnswers, gradeObjectiveQuestion } from '../services/storage';
import { useAppState } from '../hooks/useAppState';
import { PathologyImageViewer } from './PathologyImageViewer';
import { StructuredExplanation } from './StructuredExplanation';
import { NEW_YEAR_CORRECT_PRAISES } from './NewYearEffects';
import { isNewYearSeason } from '../hooks/useTheme';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export interface QuestionAnswerState {
  submitted: boolean;
  isCorrect: boolean | null;
  selectedIndices: number[];
  blankInputs: string[];
  revealedSubjective?: boolean;
}

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  mode: 'practice' | 'recite' | 'exam' | 'wrong_redo' | 'daily';
  answerState: QuestionAnswerState;
  onUpdateState: (next: QuestionAnswerState) => void;
  onCommittedResult?: (isCorrect: boolean) => void;
  flagged?: boolean;
  onToggleFlag?: () => void;
  showExplanationInline?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  total,
  mode,
  answerState,
  onUpdateState,
  onCommittedResult,
  flagged = false,
  onToggleFlag,
  showExplanationInline = true,
}) => {
  const { userData, toggleFavorite, toggleQuestionTag, cutWrongQuestion } = useAppState();
  const [shakeKey, setShakeKey] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [showTagMenu, setShowTagMenu] = useState(false);
  const tagMenuRef = useRef<HTMLDivElement>(null);

  const favRecord = userData.favorites[question.id];
  const isFav = Boolean(favRecord);
  const wrongRecord = userData.wrongBook[question.id];
  const isActiveWrong = Boolean(wrongRecord && !wrongRecord.mastered);

  const chMeta = getChapterMeta(question.chapterKey);
  const isRecite = mode === 'recite';
  const isExam = mode === 'exam';

  const blankGroups = useMemo(() => {
    if (question.type !== 'blank' || !Array.isArray(question.answerRaw)) return [];
    return question.answerRaw as string[][];
  }, [question]);

  const effectiveOptions = useMemo(() => {
    if (question.type === 'boolean') return ['正确', '错误'];
    return question.options || [];
  }, [question]);

  const correctIndices = useMemo(() => {
    if (question.type === 'single' || question.type === 'boolean') {
      const idx = typeof question.answerRaw === 'boolean' ? (question.answerRaw ? 0 : 1) : Number(question.answerRaw);
      return [idx];
    }
    if (question.type === 'multiple' && Array.isArray(question.answerRaw)) {
      return question.answerRaw as number[];
    }
    return [];
  }, [question]);

  // 切换题目时关闭标签弹层，点击弹窗外部自动收起
  useEffect(() => {
    setShowTagMenu(false);
  }, [question.id]);

  useEffect(() => {
    if (!showTagMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (tagMenuRef.current && !tagMenuRef.current.contains(e.target as Node)) {
        setShowTagMenu(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [showTagMenu]);

  const triggerFeedbackAnim = (isCorrect: boolean) => {
    if (isExam) return;
    if (isCorrect) setPopKey((k) => k + 1);
    else setShakeKey((k) => k + 1);
  };

  // 单选 / 判断点击
  const handleSelectSingle = (optIdx: number) => {
    if (isRecite) return;
    if (!isExam && answerState.submitted) return;

    const selected = [optIdx];
    if (isExam) {
      onUpdateState({ ...answerState, selectedIndices: selected, submitted: false });
      return;
    }

    const ok = gradeObjectiveQuestion(question, selected);
    onUpdateState({ ...answerState, selectedIndices: selected, submitted: true, isCorrect: ok });
    triggerFeedbackAnim(ok);
    onCommittedResult?.(ok);
  };

  // 多选切换
  const handleToggleMultiple = (optIdx: number) => {
    if (isRecite) return;
    if (!isExam && answerState.submitted) return;

    const exists = answerState.selectedIndices.includes(optIdx);
    const nextSel = exists
      ? answerState.selectedIndices.filter((i) => i !== optIdx)
      : [...answerState.selectedIndices, optIdx].sort((a, b) => a - b);

    onUpdateState({ ...answerState, selectedIndices: nextSel });
  };

  const handleSubmitMultiple = () => {
    if (!answerState.selectedIndices.length) return;
    const ok = gradeObjectiveQuestion(question, answerState.selectedIndices);
    onUpdateState({ ...answerState, submitted: true, isCorrect: ok });
    triggerFeedbackAnim(ok);
    onCommittedResult?.(ok);
  };

  // 填空提交
  const handleSubmitBlank = () => {
    const { allCorrect } = gradeBlankAnswers(question, answerState.blankInputs);
    onUpdateState({ ...answerState, submitted: true, isCorrect: allCorrect });
    triggerFeedbackAnim(allCorrect);
    onCommittedResult?.(allCorrect);
  };

  // 主观题（名解 / 简答 / 随堂自查）自评
  const handleSubjectiveEval = (mastered: boolean) => {
    onUpdateState({ ...answerState, submitted: true, isCorrect: mastered, revealedSubjective: true });
    triggerFeedbackAnim(mastered);
    onCommittedResult?.(mastered);
  };

  const revealSolution = isRecite || (!isExam && answerState.submitted);

  const stemClass =
    userData.preferences.fontScale === 'sm'
      ? 'text-[15.5px] sm:text-[16.5px]'
      : userData.preferences.fontScale === 'lg'
        ? 'text-[19px] sm:text-[21px]'
        : 'text-[17px] sm:text-[18.5px]';

  const optTextClass =
    userData.preferences.fontScale === 'sm'
      ? 'text-[14px]'
      : userData.preferences.fontScale === 'lg'
        ? 'text-[16.5px]'
        : 'text-[15px]';

  return (
    <article
      key={`${question.id}-${shakeKey}`}
      className={`paper-card p-5 sm:p-8 ${shakeKey > 0 && answerState.submitted && answerState.isCorrect === false ? 'animate-shake' : ''} ${popKey > 0 && answerState.submitted && answerState.isCorrect === true ? 'animate-pop' : ''}`}
    >
      {/* 顶部元信息栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-semibold px-2.5 py-1 rounded-lg bg-[var(--brand-soft)] text-[var(--brand)]">
            {QUESTION_TYPE_LABELS[question.type] || question.typeName}
          </span>
          <span className="text-[12px] px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            {formatChapterLabel(chMeta)}
          </span>
          <span className="text-[12px] font-mono text-[var(--text-muted)] ml-0.5">
            {index + 1} / {total}
          </span>
          {isActiveWrong && !isExam && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger)]">
              错题 · 连对 {wrongRecord.consecutiveCorrect}/2 斩
            </span>
          )}
        </div>

        {/* 右侧快捷操作：标记不确定 / 斩题 / 标签 / 收藏（换行时也始终贴右对齐） */}
        <div ref={tagMenuRef} className="flex items-center gap-1.5 relative ml-auto shrink-0">
          {isExam && onToggleFlag && (
            <button
              onClick={onToggleFlag}
              className={`option-press flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[12px] font-medium border cursor-pointer ${
                flagged
                  ? 'bg-[var(--amber-soft)] border-[var(--amber-border)] text-[var(--amber)]'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
              title="标记不确定题目 (快捷键 F)"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{flagged ? '已标记' : '不确定'}</span>
            </button>
          )}

          {!isExam && isActiveWrong && (
            <button
              onClick={() => cutWrongQuestion(question.id)}
              className="option-press flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[12px] font-medium bg-[var(--brand-soft)] text-[var(--brand)] hover:bg-[var(--brand)] hover:text-white transition-colors cursor-pointer"
              title="已彻底掌握，手动移出错题本"
            >
              <Scissors className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">斩题</span>
            </button>
          )}

          {!isExam && (
            <button
              onClick={() => setShowTagMenu((v) => !v)}
              className={`option-press p-2 rounded-xl border transition-colors cursor-pointer ${
                favRecord?.tags?.length
                  ? 'bg-[var(--amber-soft)] border-[var(--amber-border)] text-[var(--amber)]'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
              title="打标签"
            >
              <Tag className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => toggleFavorite(question.id)}
            className={`option-press p-2 rounded-xl border transition-colors cursor-pointer ${
              isFav
                ? 'bg-[var(--amber-soft)] border-[var(--amber-border)] text-[var(--amber)]'
                : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
            title="收藏题目 (快捷键 S)"
          >
            <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>

          {/* 标签下拉气泡 */}
          {showTagMenu && (
            <div
              className="absolute right-0 top-11 z-30 w-56 max-w-[calc(100vw-3rem)] p-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] animate-slide-up"
              style={{ boxShadow: 'var(--shadow-float)' }}
            >
              <div className="text-[11.5px] font-semibold text-[var(--text-muted)] mb-2">选择考前标签</div>
              <div className="flex flex-wrap gap-1.5">
                {userData.customTags.map((tag) => {
                  const active = favRecord?.tags?.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleQuestionTag(question.id, tag)}
                      className={`px-2.5 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--amber)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 已打标签展示 */}
      {favRecord && favRecord.tags.length > 0 && !isExam && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {favRecord.tags.map((t) => (
            <span
              key={t}
              className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--amber-soft)] text-[var(--amber)] border border-[var(--amber-border)]/70"
            >
              #{t}
            </span>
          ))}
        </div>
      )}

      {/* 题干正文 */}
      <h2 className={`mt-5 font-medium leading-[1.8] text-[var(--text-primary)] whitespace-pre-line ${stemClass}`}>
        {question.question}
      </h2>

      {/* 病理切片 / 标本高清图（若本题含图片） */}
      {question.image && <PathologyImageViewer src={question.image} caption={question.imageCaption} />}

      {/* ① 单选 / 多选 / 判断 选项列表 */}
      {(question.type === 'single' || question.type === 'multiple' || question.type === 'boolean') && (
        <div className="mt-5 space-y-2.5">
          {effectiveOptions.map((opt, idx) => {
            const isSelected = answerState.selectedIndices.includes(idx);
            const isCorrectOpt = correctIndices.includes(idx);

            let cardStyle =
              'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--brand-border)] hover:bg-[var(--surface-hover)]';
            let badgeStyle = 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
            let trailIcon: React.ReactNode = null;

            if (revealSolution) {
              if (isCorrectOpt) {
                cardStyle = 'bg-[var(--brand-soft)] border-[var(--brand)] shadow-[0_0_0_1px_var(--brand)]';
                badgeStyle = 'bg-[var(--brand)] text-white';
                trailIcon = <Check className="w-4 h-4 text-[var(--brand)] shrink-0" />;
              } else if (isSelected && !isCorrectOpt) {
                cardStyle = 'bg-[var(--danger-soft)] border-[var(--danger)]';
                badgeStyle = 'bg-[var(--danger)] text-white';
                trailIcon = <X className="w-4 h-4 text-[var(--danger)] shrink-0" />;
              } else {
                cardStyle = 'bg-[var(--surface)]/70 border-[var(--border)] opacity-75';
              }
            } else if (isSelected) {
              cardStyle = 'bg-[var(--brand-soft)] border-[var(--brand)] shadow-[0_0_0_1px_var(--brand)]';
              badgeStyle = 'bg-[var(--brand)] text-white';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  question.type === 'multiple' ? handleToggleMultiple(idx) : handleSelectSingle(idx)
                }
                disabled={isRecite || (!isExam && answerState.submitted)}
                className={`option-press w-full text-left flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border cursor-pointer disabled:cursor-default ${cardStyle}`}
              >
                <span
                  className={`w-7 h-7 rounded-xl text-[13px] font-semibold flex items-center justify-center shrink-0 transition-colors ${badgeStyle}`}
                >
                  {LETTERS[idx]}
                </span>
                <span className={`flex-1 leading-relaxed text-[var(--text-primary)] ${optTextClass}`}>{opt}</span>
                {trailIcon}
              </button>
            );
          })}

          {question.type === 'multiple' && !isRecite && !isExam && !answerState.submitted && (
            <div className="pt-2 flex items-center justify-between gap-3">
              <span className="text-[12.5px] text-[var(--text-muted)] leading-snug">
                多选题：选好全部答案后点击确认（快捷键 Enter 提交）
              </span>
              <button
                onClick={handleSubmitMultiple}
                disabled={!answerState.selectedIndices.length}
                className="option-press shrink-0 whitespace-nowrap px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-40 text-white text-[14px] font-medium cursor-pointer"
              >
                提交答案
              </button>
            </div>
          )}
        </div>
      )}

      {/* ② 填空题输入区 */}
      {question.type === 'blank' && (
        <div className="mt-5 space-y-3">
          {blankGroups.map((group, bIdx) => {
            const val = answerState.blankInputs[bIdx] || '';
            const grade = answerState.submitted ? gradeBlankAnswers(question, answerState.blankInputs) : null;
            const ok = grade ? grade.perBlank[bIdx] : null;
            return (
              <div key={bIdx} className="flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="text-[13px] font-medium text-[var(--text-secondary)] w-16 shrink-0">
                  第 {bIdx + 1} 空
                </span>
                <input
                  type="text"
                  disabled={isRecite || (!isExam && answerState.submitted)}
                  value={isRecite ? group[0] : val}
                  onChange={(e) => {
                    const next = [...answerState.blankInputs];
                    next[bIdx] = e.target.value;
                    onUpdateState({ ...answerState, blankInputs: next });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isExam && !answerState.submitted) {
                      e.preventDefault();
                      handleSubmitBlank();
                    }
                  }}
                  placeholder={`请输入第 ${bIdx + 1} 空关键词...`}
                  className={`flex-1 px-4 py-2.5 rounded-xl border text-[15px] outline-none transition-colors bg-[var(--bg)] ${
                    ok === true
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)]/50'
                      : ok === false
                        ? 'border-[var(--danger)] bg-[var(--danger-soft)]/50'
                        : 'border-[var(--border)] focus:border-[var(--brand)]'
                  }`}
                />
              </div>
            );
          })}
          {!isRecite && !isExam && !answerState.submitted && (
            <div className="pt-1 flex justify-end">
              <button
                onClick={handleSubmitBlank}
                className="option-press px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[14px] font-medium cursor-pointer"
              >
                核对填空
              </button>
            </div>
          )}
        </div>
      )}

      {/* ③ 主观题（名词解释 / 简答题 / 随堂自查） */}
      {(question.type === 'term' || question.type === 'short' || question.type === 'chapter_quiz') && (
        <div className="mt-5">
          {!isRecite && !answerState.revealedSubjective && !answerState.submitted && (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg)] p-6 text-center space-y-3">
              <p className="text-[14px] text-[var(--text-secondary)]">
                {isExam
                  ? '模拟考主观题：请先在脑海或草稿纸上组织答题要点，再选择下方自评状态。'
                  : '先尝试在心中完整复述核心定义与要点，再展开核对标准答案。'}
              </p>
              <button
                onClick={() => onUpdateState({ ...answerState, revealedSubjective: true })}
                className="option-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[14px] font-medium cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>点击显示参考答案</span>
              </button>
            </div>
          )}

          {!isRecite && answerState.revealedSubjective && !answerState.submitted && (
            <div className="space-y-4">
              {!isExam && (
                <div className="rounded-2xl bg-[var(--brand-soft)]/65 border border-[var(--brand-border)] px-4 py-3.5">
                  <div className="text-[12px] font-semibold text-[var(--brand)] mb-1">参考答案</div>
                  <div className="text-[14.5px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line">
                    {question.answerText}
                  </div>
                </div>
              )}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-[13.5px] text-[var(--text-secondary)]">对照要点，自评掌握程度：</span>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => handleSubjectiveEval(false)}
                    className="option-press flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--danger-soft)] hover:bg-[var(--danger)] text-[var(--danger)] hover:text-white text-[13.5px] font-medium transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>没记住（收进错题）</span>
                  </button>
                  <button
                    onClick={() => handleSubjectiveEval(true)}
                    className="option-press flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>已掌握</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 答题状态温和提示条 */}
      {!isRecite && !isExam && answerState.submitted && answerState.isCorrect !== null && (
        <div
          className={`mt-4 flex items-center justify-between px-4 py-2.5 rounded-xl text-[13.5px] font-medium animate-slide-up ${
            answerState.isCorrect
              ? 'bg-[var(--brand-soft)] text-[var(--brand)]'
              : 'bg-[var(--danger-soft)] text-[var(--danger)]'
          }`}
        >
          <span className="flex items-center gap-2">
            {answerState.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>
              {answerState.isCorrect
                ? isNewYearSeason() || document.documentElement.getAttribute('data-festive') === 'true'
                  ? NEW_YEAR_CORRECT_PRAISES[index % NEW_YEAR_CORRECT_PRAISES.length]
                  : '回答正确，记忆非常稳固！'
                : '答错啦，已自动归入错题本并展开核心解析。'}
            </span>
          </span>
          <span className="hidden sm:inline text-[11.5px] opacity-75">按 Enter / Space 进入下一题</span>
        </div>
      )}

      {/* 结构化解析与个人笔记（内联展示） */}
      {revealSolution && showExplanationInline && <StructuredExplanation question={question} />}
    </article>
  );
};
