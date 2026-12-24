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
    // 计算结束于本周六/今天所在周的网格
    const endDayOfWeek = today.getDay(); // 0=Sun..6=Sat
    const totalDays = weeks * 7;
    const start = new Date(today);
    start.setDate(today.getDate() - (totalDays - 1) - (6 - endDayOfWeek) + (6 - endDayOfWeek));

    // 让最后一列包含今天，从周日开始排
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
        col.push({
          date: key,
          count,
          isFuture,
          label: `${key} · ${count} 题`,
        });
        cur.setDate(cur.getDate() + 1);
      }
      cols.push(col);
    }
    return cols;
  }, [dailyActivity, weeks]);

  const getLevelClass = (count: number, isFuture: boolean) => {
    if (isFuture) return 'opacity-20 bg-[var(--bg-subtle)]';
    if (count === 0) return 'bg-[var(--bg-subtle)]';
    if (count <= 5) return 'bg-[#C7DED4] dark:bg-[#284237]';
    if (count <= 15) return 'bg-[#8CB8A4] dark:bg-[#3A6352]';
    if (count <= 30) return 'bg-[#5A8E77] dark:bg-[#528570]';
    return 'bg-[#3D6B59] dark:bg-[#6FA68E]';
  };

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="inline-flex gap-[5px] min-w-max">
        {grid.map((col, wi) => (
          <div key={wi} className="flex flex-col gap-[5px]">
            {col.map((cell) => (
              <div
                key={cell.date}
                title={cell.label}
                className={`w-[13px] h-[13px] sm:w-[14px] sm:h-[14px] rounded-[4px] transition-transform duration-150 hover:scale-125 ${getLevelClass(cell.count, cell.isFuture)}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-3 text-[11.5px] text-[var(--text-muted)]">
        <span>近 {weeks} 周学习节律</span>
        <div className="flex items-center gap-1.5">
          <span>少</span>
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[var(--bg-subtle)]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#C7DED4] dark:bg-[#284237]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#8CB8A4] dark:bg-[#3A6352]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#3D6B59] dark:bg-[#6FA68E]" />
          <span>多</span>
        </div>
      </div>
    </div>
  );
};
