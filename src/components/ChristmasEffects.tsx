import React, { useMemo, useState } from 'react';
import { Sparkles, X, RefreshCw, Snowflake, Gift } from 'lucide-react';
import type { ThemeId } from '../hooks/useTheme';

const XMAS_BADGE_KEY = 'naifrog_xmas_badge_2026';

export function hasXmasBadge(): boolean {
  try {
    return localStorage.getItem(XMAS_BADGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function unlockXmasBadge(): void {
  try {
    localStorage.setItem(XMAS_BADGE_KEY, '1');
  } catch {}
}

export const CHRISTMAS_FORTUNES = [
  {
    tag: '考神上上签',
    emoji: '🍎',
    title: '平安夜苹果签 · 稳过不挂',
    text: '今晚吃下这颗赛博平安果：病理切片一眼识破，生理机制倒背如流，期末成绩全员高分飘过！',
  },
  {
    tag: '锦鲤附体签',
    emoji: '🎄',
    title: '圣诞松针签 · 逢考必会',
    text: '刷过的每一道错题都会在考场上温柔发光。愿你考的都会，蒙的全对，提前解锁快乐假期！',
  },
  {
    tag: '好运加倍签',
    emoji: '🦌',
    title: '驯鹿快车签 · 记忆超稳',
    text: '驯鹿正把你的长期记忆送进海马体：钠泵、槟榔肝、负反馈、转移途径，统统稳稳锁死！',
  },
  {
    tag: '暖冬治愈签',
    emoji: '☃️',
    title: '初雪暖茶签 · 劳逸结合',
    text: '认真备考的你已经超级厉害啦！平安夜刷完今天的小目标就早点休息，好睡眠记忆力翻倍哦。',
  },
  {
    tag: '学霸高光签',
    emoji: '⭐',
    title: '伯利恒星签 · 一击即中',
    text: '你的知识网络正在悄然连成一片星空——简答题踩中每一个采分点，名词解释一字不差！',
  },
  {
    tag: '假期倒数签',
    emoji: '🎁',
    title: '归家礼盒签 · 满分凯旋',
    text: '熬过最后这十几天的冲刺，1月13日就能带着漂亮成绩单和轻松心情，奔向自由热烈的寒假！',
  },
];

export const CHRISTMAS_CORRECT_PRAISES = [
  '叮叮当！这道题稳稳拿捏 🎄',
  '平安夜锦鲤附体，记忆超稳固 🍎',
  '圣诞老人给你的正确率点了个赞 🦌',
  '雪落无声，但这道考点你答得超响亮 ❄️',
  '回答正确！离 1 月 13 日开心放假又近一步 🎁',
];

interface SnowfallOverlayProps {
  enabled: boolean;
  burst?: boolean;
  isDark?: boolean;
}

export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({ enabled, burst = false, isDark = false }) => {
  const flakes = useMemo(() => {
    const count = burst ? 42 : 20;
    const symbols = ['❄', '❅', '•', '✦', '•'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${((i * 19 + (i % 5) * 7) % 98) + 1}%`,
      size: burst ? 10 + (i % 5) * 3.5 : 9 + (i % 4) * 3,
      dur: burst ? `${4.5 + (i % 5) * 1.1}s` : `${9.5 + (i % 7) * 2.1}s`,
      delay: burst ? `${-(i % 6) * 0.4}s` : `${-(i % 10) * 1.4}s`,
      drift: `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10)}px`,
      op: isDark ? 0.48 + (i % 3) * 0.14 : 0.42 + (i % 3) * 0.12,
      symbol: symbols[i % symbols.length],
    }));
  }, [burst, isDark]);

  if (!enabled && !burst) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-[55]" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={`${burst ? 'b' : 'n'}-${f.id}`}
          className="snowflake"
          style={
            {
              left: f.left,
              fontSize: `${f.size}px`,
              color: isDark ? '#F5F7FA' : 'var(--brand)',
              '--snow-dur': f.dur,
              '--snow-delay': f.delay,
              '--snow-drift': f.drift,
              '--snow-op': f.op,
            } as React.CSSProperties
          }
        >
          {f.symbol}
        </span>
      ))}
    </div>
  );
};

interface ChristmasEggModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTheme: (id: ThemeId) => void;
  onToggleSnow: () => void;
  snowEnabled: boolean;
  onUnlockBadge: () => void;
  triggerSource?: 'bell' | 'logo';
}

export const ChristmasEggModal: React.FC<ChristmasEggModalProps> = ({
  open,
  onClose,
  onSelectTheme,
  onToggleSnow,
  snowEnabled,
  onUnlockBadge,
  triggerSource = 'bell',
}) => {
  const [fortuneIdx, setFortuneIdx] = useState(() =>
    Math.floor(Math.random() * CHRISTMAS_FORTUNES.length)
  );
  const [spinKey, setSpinKey] = useState(0);

  React.useEffect(() => {
    if (open) {
      unlockXmasBadge();
      onUnlockBadge();
    }
  }, [open, onUnlockBadge]);

  if (!open) return null;
  const fortune = CHRISTMAS_FORTUNES[fortuneIdx];

  const drawNext = () => {
    setFortuneIdx((prev) => (prev + 1 + Math.floor(Math.random() * (CHRISTMAS_FORTUNES.length - 1))) % CHRISTMAS_FORTUNES.length);
    setSpinKey((k) => k + 1);
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md paper-card p-6 sm:p-7 animate-pop overflow-hidden"
        style={{ boxShadow: 'var(--shadow-float)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 柔和节日暖光晕 */}
        <div
          className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full blur-3xl opacity-75"
          style={{ background: 'radial-gradient(circle, var(--aura-glow) 0%, transparent 72%)' }}
        />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] cursor-pointer"
          aria-label="关闭"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative space-y-5 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--amber-soft)] border border-[var(--amber-border)] text-[var(--amber)] text-[12px] font-semibold">
            <Gift className="w-3.5 h-3.5" />
            <span>
              {triggerSource === 'logo'
                ? '恭喜发现隐藏彩蛋 · 连点萌犬触发！'
                : '平安夜限定 · 奶蛙圣诞盲盒'}
            </span>
          </div>

          {/* 签文主体 */}
          <div
            key={spinKey}
            className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-5 space-y-2.5 animate-slide-up"
          >
            <div className="text-[40px] leading-none">{fortune.emoji}</div>
            <div className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand)]">
              {fortune.tag}
            </div>
            <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">{fortune.title}</h3>
            <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              {fortune.text}
            </p>
          </div>

          {/* 解锁限定徽章提示 */}
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[var(--brand-soft)]/80 border border-[var(--brand-border)] text-[12.5px] text-[var(--brand)] font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>已点亮限定徽章：「平安夜刷题锦鲤 🎄」</span>
          </div>

          {/* 一键切换圣诞主题 + 飘雪 */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={() => onSelectTheme('xmas-day')}
              className="option-press py-2.5 px-3 rounded-xl bg-[#FBEEEE] text-[#B54144] border border-[#ECC7C8] text-[13px] font-medium cursor-pointer"
            >
              🎄 圣诞松果红
            </button>
            <button
              onClick={() => onSelectTheme('xmas-night')}
              className="option-press py-2.5 px-3 rounded-xl bg-[#25201E] text-[#EFC26A] border border-[#4F413A] text-[13px] font-medium cursor-pointer"
            >
              🕯️ 平安夜壁炉
            </button>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={drawNext}
              className="option-press flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>再抽一签</span>
            </button>
            <button
              onClick={onToggleSnow}
              className="option-press inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)] text-[13px] font-medium cursor-pointer"
            >
              <Snowflake className="w-4 h-4 text-[var(--brand)]" />
              <span>{snowEnabled ? '关飘雪' : '开飘雪'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
