import React from 'react';
import { CheckCircle2, AlertCircle, Sparkles, Info } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';

export const ToastContainer: React.FC = () => {
  const { toasts } = useAppState();
  if (!toasts.length) return null;

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[80] flex flex-col gap-2 pointer-events-none px-4 w-full max-w-sm">
      {toasts.map((t) => {
        const icon =
          t.tone === 'danger' ? (
            <AlertCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
          ) : t.tone === 'amber' ? (
            <Sparkles className="w-4 h-4 text-[var(--amber)] shrink-0" />
          ) : t.tone === 'neutral' ? (
            <Info className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[var(--brand)] shrink-0" />
          );

        return (
          <div
            key={t.id}
            className="animate-slide-up flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-[13.5px] font-medium text-[var(--text-primary)]"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            {icon}
            <span>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
};
