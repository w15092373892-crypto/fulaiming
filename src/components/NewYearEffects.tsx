import React, { useMemo, useState } from 'react';
import { Sparkles, X, RefreshCw, Gift } from 'lucide-react';
import type { ThemeId } from '../hooks/useTheme';

const NY_BADGE_KEY = 'naifrog_ny_badge_2027';

export function hasNewYearBadge(): boolean {
  try {
    return localStorage.getItem(NY_BADGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function unlockNewYearBadge(): void {
  try {
    localStorage.setItem(NY_BADGE_KEY, '1');
  } catch {}
}

export const NEW_YEAR_FORTUNES = [
  {
    tag: '2027 上上签',
    emoji: '🏮',
    title: '岁启鸿运签 · 科科高分',
    text: '新岁第一签！愿你病理切片一眼洞穿，生理调节倒背如流，2027 开局就是漂亮成绩单！',
  },
  {
    tag: '跨年烟火签',
    emoji: '🎆',
    title: '烟火向星辰签 · 逢考必会',
    text: '你认真刷过的每一道错题，都会在考场化作最亮的烟花。所见皆熟题，下笔如有神！',
  },
  {
    tag: '梅雪清雅签',
    emoji: '🌸',
    title: '岁朝梅雪签 · 记忆超稳',
    text: '暗香浮动记牢考点：钠泵、槟榔肝、负反馈、转移途径，统统稳稳锁进长期记忆！',
  },
  {
    tag: '锦鲤好运签',
    emoji: '🧧',
    title: '新年开门红签 · 稳过不挂',
    text: '收下这枚 2027 锦鲤红包：简答踩中每个采分点，名解一字不差，多选绝不漏选！',
  },
  {
    tag: '琥珀暖冬签',
    emoji: '✨',
    title: '暖灯星光签 · 劳逸结合',
    text: '备考路上你已经超棒啦！跨年刷完今日目标就早点休息，好睡眠让海马体效率翻倍。',
  },
  {
    tag: '归家倒数签',
    emoji: '🎁',
    title: '凯旋归家签 · 假期快乐',
    text: '再冲刺这十几天，1 月 13 日就能带着满分好心情，奔向自由热烈的 2027 寒假！',
  },
];

export const NEW_YEAR_CORRECT_PRAISES = [
  '新年开门红！这道题稳稳拿捏 🏮',
  '烟火向星辰，记忆超稳固 ✨',
  '2027 锦鲤附体，考点精准命中 🧧',
  '梅雪映高分，答得漂亮极了 🌸',
  '回答正确！离 1 月 13 日开心放假又近一步 🎆',
];

interface NewYearParticlesOverlayProps {
  enabled: boolean;
  burst?: boolean;
  themeId: ThemeId;
  isDark?: boolean;
}

export const NewYearParticlesOverlay: React.FC<NewYearParticlesOverlayProps> = ({
  enabled,
  burst = false,
  themeId,
  isDark = false,
}) => {
  const particles = useMemo(() => {
    const count = burst ? 40 : 18;
    const isPlum = themeId === 'ny-plum';
    const isWarmDark = themeId === 'ny-firework' || themeId === 'ny-amber';

    const palette = isPlum
      ? ['#C44D66', '#D98A9E', '#C9913B', '#8CB5D6']
      : isWarmDark
        ? ['#F2C46B', '#EBB95F', '#EB869A', '#FFF4DC']
        : themeId === 'ny-cinnabar'
          ? ['#C5912C', '#D8AC52', '#C24A48', '#E5B670']
          : isDark
            ? ['#EBB95F', '#E8ECF6', '#7DA3DC']
            : ['#C5912C', '#D99B26', '#E3A4B2'];

    const symbols = isPlum
      ? ['✿', '✦', '·', '❀', '·']
      : ['✦', '·', '✧', '✦', '·'];

    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${((i * 23 + (i % 5) * 9) % 96) + 2}%`,
      size: burst ? 10 + (i % 5) * 3.5 : 8 + (i % 4) * 2.8,
      dur: burst ? `${4.2 + (i % 5) * 1.0}s` : `${10 + (i % 7) * 2.1}s`,
      delay: burst ? `${-(i % 6) * 0.35}s` : `${-(i % 10) * 1.5}s`,
      drift: `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 11)}px`,
      op: isDark ? 0.5 + (i % 3) * 0.14 : 0.4 + (i % 3) * 0.12,
      color: palette[i % palette.length],
      symbol: symbols[i % symbols.length],
    }));
  }, [burst, themeId, isDark]);

  if (!enabled && !burst) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-[55]" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={`${burst ? 'b' : 'n'}-${p.id}`}
          className="ny-particle"
          style={
            {
              left: p.left,
              fontSize: `${p.size}px`,
              color: p.color,
              '--p-dur': p.dur,
              '--p-delay': p.delay,
              '--p-drift': p.drift,
              '--p-op': p.op,
            } as React.CSSProperties
          }
        >
          {p.symbol}
        </span>
      ))}
    </div>
  );
};

interface NewYearEggModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTheme: (id: ThemeId) => void;
  onToggleFx: () => void;
  fxEnabled: boolean;
  onUnlockBadge: () => void;
  triggerSource?: 'bell' | 'logo';
}

const FESTIVE_QUICK_LIST: Array<{ id: ThemeId; label: string; style: React.CSSProperties }> = [
  {
    id: 'ny-cinnabar',
    label: '🏮 朱砂鎏金',
    style: { backgroundColor: '#FCEEEF', color: '#B83B3A', borderColor: '#C5912C' },
  },
  {
    id: 'ny-firework',
    label: '🎆 跨年烟火夜',
    style: { backgroundColor: '#1B1D2A', color: '#EBB95F', borderColor: 'rgba(235,185,95,0.5)' },
  },
  {
    id: 'ny-plum',
    label: '🌸 岁朝梅雪',
    style: { backgroundColor: '#F6F9FC', color: '#C44D66', borderColor: 'rgba(196,77,102,0.42)' },
  },
  {
    id: 'ny-amber',
    label: '✨ 琥珀新岁',
    style: { backgroundColor: '#261C1A', color: '#F0B254', borderColor: 'rgba(240,178,84,0.48)' },
  },
];

export const NewYearEggModal: React.FC<NewYearEggModalProps> = ({
  open,
  onClose,
  onSelectTheme,
  onToggleFx,
  fxEnabled,
  onUnlockBadge,
  triggerSource = 'bell',
}) => {
  const [fortuneIdx, setFortuneIdx] = useState(() =>
    Math.floor(Math.random() * NEW_YEAR_FORTUNES.length)
  );
  const [spinKey, setSpinKey] = useState(0);

  React.useEffect(() => {
    if (open) {
      unlockNewYearBadge();
      onUnlockBadge();
    }
  }, [open, onUnlockBadge]);

  if (!open) return null;
  const fortune = NEW_YEAR_FORTUNES[fortuneIdx];

  const drawNext = () => {
    setFortuneIdx(
      (prev) => (prev + 1 + Math.floor(Math.random() * (NEW_YEAR_FORTUNES.length - 1))) % NEW_YEAR_FORTUNES.length
    );
    setSpinKey((k) => k + 1);
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/52 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md paper-card p-6 sm:p-7 animate-pop overflow-hidden"
        style={{ boxShadow: 'var(--shadow-float)' }}
        onClick={(e) => e.stopPropagation()}
      >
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
                : '2027 元旦限定 · 奶蛙新年盲盒'}
            </span>
          </div>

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

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[var(--brand-soft)]/80 border border-[var(--brand-border)] text-[12.5px] text-[var(--brand)] font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>已点亮限定徽章：「2027 新岁锦鲤 🏮」</span>
          </div>

          {/* 4 套元旦限定皮肤一键直切（2×2 网格） */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            {FESTIVE_QUICK_LIST.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectTheme(item.id)}
                style={item.style}
                className="option-press py-2.5 px-3 rounded-xl border text-[13px] font-medium cursor-pointer"
              >
                {item.label}
              </button>
            ))}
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
              onClick={onToggleFx}
              className="option-press inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)] text-[13px] font-medium cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[var(--brand)]" />
              <span>{fxEnabled ? '关星光' : '开星光'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
