import React from 'react';
import { Grid3X3, PenLine, X } from 'lucide-react';
import type { Question } from '../types/quiz';
import type { QuestionAnswerState } from './QuestionCard';
import { useAppState } from '../hooks/useAppState';

interface AnswerSheetPanelProps {
  questions: Question[];
  currentIndex: number;
  states: Record<string, QuestionAnswerState>;
  flaggedIds?: Set<string>;
  isExam?: boolean;
  onJump: (idx: number) => void;
  onCloseMobile?: () => void;
}

export const AnswerSheetPanel: React.FC<AnswerSheetPanelProps> = ({
  questions,
  currentIndex,
  states,
  flaggedIds,
  isExam = false,
  onJump,
  onCloseMobile,
}) => {
  const { userData, saveNote } = useAppState();
  const currentQuestion = questions[currentIndex];
  const noteVal = currentQuestion ? userData.notes[currentQuestion.id] || '' : '';

  const answeredCount = questions.filter((q) => {
    const st = states[q.id];
    if (!st) return false;
    if (isExam) {
      return (
        st.selectedIndices.length > 0 ||
        st.blankInputs.some((x) => x.trim().length > 0) ||
        st.submitted
      );
    }
    return st.submitted;
  }).length;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-3.5 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <Grid3X3 className="w-4 h-4 text-[var(--brand)]" />
          <span className="text-[14.5px] font-semibold text-[var(--text-primary)]">答题卡</span>
          <span className="text-[12px] text-[var(--text-muted)]">
            {answeredCount}/{questions.length}
          </span>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 题号网格 */}
      <div className="py-4 overflow-y-auto max-h-[320px] grid grid-cols-5 gap-2 pr-1">
        {questions.map((q, i) => {
          const st = states[q.id];
          const isCurrent = i === currentIndex;
          const isFlagged = flaggedIds?.has(q.id);

          let cls = 'bg-[var(--bg)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--brand)]';
          if (isExam) {
            const hasAns =
              st &&
              (st.selectedIndices.length > 0 || st.blankInputs.some((v) => v.trim()) || st.submitted);
            if (isFlagged) {
              cls = 'bg-[var(--amber-soft)] text-[var(--amber)] border-[var(--amber-border)] font-semibold';
            } else if (hasAns) {
              cls = 'bg-[var(--brand-soft)] text-[var(--brand)] border-[var(--brand-border)] font-semibold';
            }
          } else if (st?.submitted) {
            cls = st.isCorrect
              ? 'bg-[var(--brand)] text-white border-[var(--brand)] font-semibold'
              : 'bg-[var(--danger)] text-white border-[var(--danger)] font-semibold';
          }

          return (
            <button
              key={q.id}
              onClick={() => {
                onJump(i);
                onCloseMobile?.();
              }}
              className={`h-9 rounded-xl text-[12.5px] border transition-all cursor-pointer relative ${cls} ${
                isCurrent ? 'ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--surface)]' : ''
              }`}
            >
              {i + 1}
              {isFlagged && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--amber)] border border-white" />
              )}
            </button>
          );
        })}
      </div>

      {/* 图例 */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)] pb-4 border-b border-[var(--border)]">
        {isExam ? (
          <>
            <span className="flex items-center gap-1">
              <i className="w-2.5 h-2.5 rounded-full bg-[var(--brand-soft)] border border-[var(--brand)] inline-block" />
              已作答
            </span>
            <span className="flex items-center gap-1">
              <i className="w-2.5 h-2.5 rounded-full bg-[var(--amber)] inline-block" />
              不确定
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1">
              <i className="w-2.5 h-2.5 rounded-full bg-[var(--brand)] inline-block" />
              答对
            </span>
            <span className="flex items-center gap-1">
              <i className="w-2.5 h-2.5 rounded-full bg-[var(--danger)] inline-block" />
              答错
            </span>
          </>
        )}
        <span className="flex items-center gap-1">
          <i className="w-2.5 h-2.5 rounded-full bg-[var(--bg)] border border-[var(--border)] inline-block" />
          未作答
        </span>
      </div>

      {/* 快捷笔记区（非模考或随时草稿） */}
      {currentQuestion && !isExam && (
        <div className="pt-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--text-secondary)] mb-2">
            <span className="flex items-center gap-1.5">
              <PenLine className="w-3.5 h-3.5 text-[var(--brand)]" />
              <span>本题随手笔记</span>
            </span>
            <span className="text-[11px] font-normal text-[var(--text-muted)]">第 {currentIndex + 1} 题</span>
          </div>
          <textarea
            value={noteVal}
            onChange={(e) => saveNote(currentQuestion.id, e.target.value)}
            placeholder="记下切片鉴别特征、容易混淆的点或背诵口诀..."
            rows={5}
            className="w-full flex-1 resize-none rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-[var(--brand)] px-3 py-2.5 text-[13px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
          />
        </div>
      )}

      {/* 电脑端快捷键提示 */}
      <div className="hidden lg:block pt-4 mt-auto text-[11.5px] text-[var(--text-muted)] space-y-1 border-t border-[var(--border)]">
        <div className="font-medium text-[var(--text-secondary)] mb-1">键盘快捷键</div>
        <div className="flex justify-between">
          <span>选择选项</span>
          <kbd className="font-mono px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">A–E / 1–5</kbd>
        </div>
        <div className="flex justify-between">
          <span>下一题 / 提交</span>
          <kbd className="font-mono px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">Enter / Space</kbd>
        </div>
        <div className="flex justify-between">
          <span>切换题目</span>
          <kbd className="font-mono px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">← / →</kbd>
        </div>
        <div className="flex justify-between">
          <span>收藏本题</span>
          <kbd className="font-mono px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">S</kbd>
        </div>
      </div>
    </div>
  );
};
