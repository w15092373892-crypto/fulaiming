import React, { useMemo, useState } from 'react';
import { BookOpenText, GitCompareArrows, PenLine, Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { Question } from '../types/quiz';
import { matchConfusionNote, PATHOLOGY_HIGHLIGHT_TERMS } from '../data/chapters';
import { useAppState } from '../hooks/useAppState';

interface StructuredExplanationProps {
  question: Question;
  compact?: boolean;
}

function renderHighlightedText(text: string): React.ReactNode {
  if (!text) return null;
  const sortedTerms = [...PATHOLOGY_HIGHLIGHT_TERMS].sort((a, b) => b.length - a.length);
  const escaped = sortedTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    if (sortedTerms.includes(part)) {
      return (
        <mark
          key={idx}
          className="px-1 py-0.5 mx-0.5 rounded-md bg-[var(--amber-soft)] text-[var(--text-primary)] font-semibold border border-[var(--amber-border)]/70"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const StructuredExplanation: React.FC<StructuredExplanationProps> = ({ question, compact = false }) => {
  const { userData, saveNote } = useAppState();
  const noteValue = userData.notes[question.id] || '';
  const [showConfusion, setShowConfusion] = useState(true);
  const [showNote, setShowNote] = useState(Boolean(noteValue));

  const confusion = useMemo(() => {
    if (question.confusionNote) {
      return { title: '易混淆概念对比', compare: question.confusionNote };
    }
    return matchConfusionNote(`${question.question} ${question.explanation || ''} ${question.answerText}`);
  }, [question]);

  return (
    <div className={`animate-slide-up space-y-3 ${compact ? '' : 'mt-5 pt-5 border-t border-[var(--border)]'}`}>
      {/* 参考答案摘要 */}
      <div className="rounded-2xl bg-[var(--brand-soft)]/70 border border-[var(--brand-border)] px-4 py-3.5">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--brand)] mb-1">
          <Check className="w-3.5 h-3.5" />
          <span>参考答案</span>
        </div>
        <div className="text-[14.5px] font-medium leading-relaxed text-[var(--text-primary)] whitespace-pre-line">
          {renderHighlightedText(question.answerText)}
        </div>
      </div>

      {/* 考点结构化解析 */}
      {question.explanation && (
        <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] px-4 py-3.5">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
            <BookOpenText className="w-3.5 h-3.5 text-[var(--brand)]" />
            <span>考点解析（已自动高亮核心词）</span>
          </div>
          <p className="text-[14px] leading-[1.82] text-[var(--text-secondary)] whitespace-pre-line">
            {renderHighlightedText(question.explanation)}
          </p>
        </div>
      )}

      {/* 可折叠：易混淆概念对比 */}
      {confusion && (
        <div className="rounded-2xl bg-[var(--amber-soft)]/60 border border-[var(--amber-border)] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowConfusion((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-2.5 text-left cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--amber)]">
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>{confusion.title}</span>
            </span>
            {showConfusion ? (
              <ChevronUp className="w-3.5 h-3.5 text-[var(--amber)]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[var(--amber)]" />
            )}
          </button>
          {showConfusion && (
            <p className="px-4 pb-3.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              {confusion.compare}
            </p>
          )}
        </div>
      )}

      {/* 可折叠：个人记忆口诀 / 笔记 */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowNote((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-left cursor-pointer"
        >
          <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text-secondary)]">
            <PenLine className="w-3.5 h-3.5 text-[var(--brand)]" />
            <span>{noteValue ? '个人笔记（已记录）' : '添加个人笔记 / 记忆口诀'}</span>
          </span>
          {showNote ? (
            <ChevronUp className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          )}
        </button>
        {showNote && (
          <div className="px-4 pb-3.5">
            <textarea
              value={noteValue}
              onChange={(e) => saveNote(question.id, e.target.value)}
              placeholder="记录你的专属口诀、切片识别要点或易错提醒（自动保存）..."
              rows={2}
              className="w-full resize-none bg-[var(--bg)] border border-[var(--border)] focus:border-[var(--brand)] rounded-xl px-3 py-2 text-[13.5px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
            />
          </div>
        )}
      </div>
    </div>
  );
};
