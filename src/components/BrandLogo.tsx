import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  subtitle = 'Pathology Studio',
}) => {
  const dims =
    size === 'sm' ? 'w-9 h-9 rounded-xl' : size === 'lg' ? 'w-14 h-14 rounded-[18px]' : 'w-11 h-11 rounded-2xl';

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`relative shrink-0 overflow-hidden logo-aura border border-white/70 dark:border-white/15 ${dims}`}
      >
        <img
          src="./app-icon.jpg"
          alt="病理刷刷乐 Logo"
          className="w-full h-full object-cover"
          draggable={false}
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 48%)',
          }}
        />
      </div>
      {showText && (
        <div className="min-w-0">
          <div className="font-semibold tracking-tight text-[16px] leading-tight text-[var(--text-primary)] truncate">
            病理刷刷乐
          </div>
          <div className="text-[11px] tracking-wide text-[var(--text-muted)] mt-0.5 truncate">
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
