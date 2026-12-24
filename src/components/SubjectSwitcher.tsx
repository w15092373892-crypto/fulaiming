import React from 'react';
import { BookMarked, Plus } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';

export const SubjectSwitcher: React.FC = () => {
  const { subjects, activeSubject, setActiveSubject, allQuestions, setActiveTab } = useAppState();

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-muted)] shrink-0 pr-1">
        <BookMarked className="w-3.5 h-3.5 text-[var(--brand)]" />
        <span>科目</span>
      </div>
      {subjects.map((sub) => {
        const count = allQuestions.filter((q) => (q.subject || 'pathology') === sub.id).length;
        const active = activeSubject === sub.id;
        return (
          <button
            key={sub.id}
            onClick={() => setActiveSubject(sub.id)}
            className={`option-press shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium border cursor-pointer transition-all ${
              active
                ? 'bg-[var(--brand)] text-white border-[var(--brand)] shadow-xs'
                : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--brand-border)]'
            }`}
          >
            <span>{sub.shortName}</span>
            <span
              className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                active ? 'bg-white/20 text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
      <button
        onClick={() => setActiveTab('bank')}
        className="option-press shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12.5px] font-medium border border-dashed border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--brand)] hover:border-[var(--brand)] transition-colors cursor-pointer"
        title="导入新科目题库"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>新科目</span>
      </button>
    </div>
  );
};
