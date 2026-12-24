import React, { useMemo } from 'react';
import { formatDateKey } from '../services/storage';

interface HeatmapProps {
  dailyActivity: Record<string, number>;
  weeks?: number;
}

export const Heatmap: React.FC<HeatmapProps> = ({ dailyActivity, weeks = 16 }) => {
  const grid = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDayOfWeek = today.getDay();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (weeks - 1) * 7 - endDayOfWeek);

    const cols: Array<Array<{ date: string; count: number; isFuture: boolean; label: string }>> = [];
    const cur = new Date(startDate);
    for (let w = 0; w < weeks; w++) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const key = formatDateKey(cur);
        const isFuture = cur.getTime() > today.getTime();
        const count = isFuture ? 0 : dailyActivity[key] || 0;
        col.push({ date: key, count, isFuture, label: `${key} · ${count} 题` });
        cur.setDate(cur.getDate() + 1);
      }
      cols.push(col);
    }
    return cols;
  }, [dailyActivity, weeks]);

  const getColor = (count: number, isFuture: boolean): string => {
    if (isFuture || count === 0) return 'var(--bg-subtle)';
    if (count <= 5) return 'var(--heat-1)';
    if (count <= 15) return 'var(--heat-2)';
    if (count <= 30) return 'var(--heat-3)';
    return 'var(--heat-4)';
  };

  return (
    <div className="w-full overflow-x-auto no-scrollbar pb-1">
      <div className="inline-flex gap-[5px] min-w-max">
        {grid.map((col, wi) => (
          <div key={wi} className="flex flex-col gap-[5px]">
            {col.map((cell) => (
              <div
                key={cell.date}
                title={cell.label}
                style={{
                  backgroundColor: getColor(cell.count, cell.isFuture),
                  opacity: cell.isFuture ? 0.28 : 1,
                }}
                className="w-[13px] h-[13px] sm:w-[14px] sm:h-[14px] rounded-[4px] transition-transform duration-150 hover:scale-125"
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-3 text-[11.5px] text-[var(--text-muted)]">
        <span>近 {weeks} 周学习节律</span>
        <div className="flex items-center gap-1.5">
          <span>少</span>
          <span className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: 'var(--bg-subtle)' }} />
          <span className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: 'var(--heat-1)' }} />
          <span className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: 'var(--heat-2)' }} />
          <span className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: 'var(--heat-3)' }} />
          <span className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: 'var(--heat-4)' }} />
          <span>多</span>
        </div>
      </div>
    </div>
  );
};
