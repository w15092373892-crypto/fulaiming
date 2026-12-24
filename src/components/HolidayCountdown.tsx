import React, { useEffect, useState } from 'react';
import { Palmtree, Gift } from 'lucide-react';

interface HolidayCountdownProps {
  targetDateStr: string; // 'YYYY-MM-DD'
  label: string;
  onEditDate: () => void;
  onOpenXmasEgg: () => void;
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
  onOpenXmasEgg,
}) => {
  const [parts, setParts] = useState<TimeParts>(() => calcParts(targetDateStr));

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
      {/* 四格实时跳动时钟卡 */}
      <button
        type="button"
        onClick={onEditDate}
        title="点击可前往「我的」修改放假日期"
        className="option-press group inline-flex flex-wrap items-center gap-2.5 px-3 py-2 rounded-2xl bg-[var(--bg)]/90 border border-[var(--border)] hover:border-[var(--brand-border)] cursor-pointer text-left"
      >
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--brand)] pr-1">
          <Palmtree className="w-3.5 h-3.5 shrink-0" />
          <span>
            距{label}（{dateDisplay}）
          </span>
        </div>

        {parts.arrived ? (
          <span className="text-[13px] font-semibold text-[var(--brand)]">🎉 假期已经开始啦！</span>
        ) : (
          <div className="flex items-center gap-1.5">
            {cells.map((c, idx) => (
              <div
                key={c.unit}
                className={`flex items-baseline gap-0.5 px-2 py-1 rounded-xl border ${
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

      {/* 圣诞盲盒彩蛋按钮 */}
      <button
        type="button"
        onClick={onOpenXmasEgg}
        className="option-press animate-bell inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[var(--amber-soft)] hover:bg-[var(--amber)]/20 border border-[var(--amber-border)] text-[var(--amber)] text-[12.5px] font-semibold cursor-pointer"
        title="点击拆开平安夜圣诞盲盒"
      >
        <Gift className="w-3.5 h-3.5" />
        <span>🎄 平安夜彩蛋</span>
      </button>
    </div>
  );
};
