import React, { useRef } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
  onSecretEasterEgg?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  subtitle = 'Naifrog Studio',
  onSecretEasterEgg,
}) => {
  const tapRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 });
  const dims =
    size === 'sm' ? 'w-9 h-9 rounded-xl' : size === 'lg' ? 'w-14 h-14 rounded-[18px]' : 'w-11 h-11 rounded-2xl';

  const handleTap = () => {
    if (!onSecretEasterEgg) return;
    const now = Date.now();
    if (now - tapRef.current.last > 1400) {
      tapRef.current = { count: 1, last: now };
    } else {
      tapRef.current = { count: tapRef.current.count + 1, last: now };
    }
    if (tapRef.current.count >= 5) {
      tapRef.current = { count: 0, last: 0 };
      onSecretEasterEgg();
    }
  };

  return (
    <div
      onClick={handleTap}
      className={`flex items-center gap-3 select-none ${onSecretEasterEgg ? 'cursor-pointer' : ''}`}
      title={onSecretEasterEgg ? '连点 5 次萌犬触发 2027 元旦隐藏彩蛋 🏮' : undefined}
    >
      <div
        className={`relative shrink-0 overflow-hidden logo-aura border border-white/75 dark:border-white/15 transition-transform active:scale-95 ${dims}`}
      >
        <img
          src="./app-icon.jpg"
          alt="奶蛙刷刷乐 Logo"
          className="w-full h-full object-cover"
          draggable={false}
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 48%)',
          }}
        />
      </div>
      {showText && (
        <div className="min-w-0">
          <div className="font-semibold tracking-tight text-[16px] leading-tight text-[var(--text-primary)] truncate">
            奶蛙刷刷乐
          </div>
          <div className="text-[11px] tracking-wide text-[var(--text-muted)] mt-0.5 truncate">
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
