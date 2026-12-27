import React, { useEffect, useState } from 'react';
import { Palmtree, Gift, Sparkles } from 'lucide-react';
import { isNewYearSeason } from '../hooks/useTheme';

interface HolidayCountdownProps {
  targetDateStr: string;
  label: string;
  onEditDate: () => void;
  onOpenNewYearEgg: () => void;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function calcParts(targetDateStr: string): TimeParts {
  const nums = targetDateStr.split('-').map(Number);
  if (nums.length !== 3 || nums.some(isNaN)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }
  const target = new Date(nums[0], nums[1] - 1, nums[2], 0, 0, 0);
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, arrived: false };
}

export const HolidayCountdown: React.FC<HolidayCountdownProps> = ({
  targetDateStr,
  label,
  onEditDate,
  onOpenNewYearEgg,
}) => {
  const [parts, setParts] = useState<TimeParts>(() => calcParts(targetDateStr));
  const festiveNow = isNewYearSeason();

  useEffect(() => {
    setParts(calcParts(targetDateStr));
    const timer = window.setInterval(() => {
      setParts(calcParts(targetDateStr));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetDateStr]);

  const pad = (n: number) => String(n).padStart(2, '0');
  const dateDisplay = targetDateStr.slice(5).replace('-', '月') + '日';

  const cells = [
    { val: String(parts.days), unit: '天' },
    { val: pad(parts.hours), unit: '时' },
    { val: pad(parts.minutes), unit: '分' },
    { val: pad(parts.seconds), unit: '秒' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={onEditDate}
        title="点击可前往「我的」修改放假日期"
        className="option-press group inline-flex flex-wrap items-center justify-center sm:justify-start gap-2.5 px-3.5 py-2 rounded-2xl bg-[var(--bg)]/90 border border-[var(--border)] hover:border-[var(--brand-border)] cursor-pointer text-left"
      >
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--brand)] pr-0.5">
          <Palmtree className="w-3.5 h-3.5 shrink-0" />
          <span>
            距{label}（{dateDisplay}）
          </span>
        </div>

        {parts.arrived ? (
          <span className="text-[13px] font-semibold text-[var(--brand)]">🎉 假期已经开始啦！</span>
        ) : (
          <div className="grid grid-cols-4 gap-1.5">
            {cells.map((c, idx) => (
              <div
                key={c.unit}
                className={`min-w-[46px] sm:min-w-[50px] flex items-baseline justify-center gap-0.5 px-2 py-1 rounded-xl border transition-colors ${
                  idx === 3
                    ? 'bg-[var(--brand-soft)] border-[var(--brand-border)] text-[var(--brand)]'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-primary)]'
                }`}
              >
                <span className="font-mono tabular-nums text-[14px] sm:text-[15px] font-bold leading-none">
                  {c.val}
                </span>
                <span className="text-[10.5px] text-[var(--text-muted)] font-medium">{c.unit}</span>
              </div>
            ))}
          </div>
        )}
      </button>

      <button
        type="button"
        onClick={onOpenNewYearEgg}
        className="option-press animate-bell inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[var(--amber-soft)] hover:bg-[var(--amber)]/20 border border-[var(--amber-border)] text-[var(--amber)] text-[12.5px] font-semibold cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
        title={festiveNow ? '点击拆开 2027 元旦盲盒' : '点击抽取今日考神签'}
      >
        {festiveNow ? <Gift className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
        <span>{festiveNow ? '🏮 2027 元旦盲盒' : '✨ 考神抽签'}</span>
      </button>
    </div>
  );
};
