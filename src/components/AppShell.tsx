import React from 'react';
import {
  Home,
  BookOpenCheck,
  FileClock,
  BookmarkCheck,
  FolderUp,
  Smartphone,
  Palette,
  User,
  Flame,
  Sparkles,
} from 'lucide-react';
import type { NavTab } from '../types/quiz';
import { BrandLogo } from './BrandLogo';
import { useAppState } from '../hooks/useAppState';
import type { ThemeMeta } from '../hooks/useTheme';

interface AppShellProps {
  currentTheme: ThemeMeta;
  onCycleTheme: () => void;
  fxEnabled: boolean;
  onToggleFx: () => void;
  onLogoEasterEgg: () => void;
  children: React.ReactNode;
}

const SIDEBAR_ITEMS: Array<{ id: NavTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'home', label: '学习概览', icon: Home },
  { id: 'practice', label: '刷题中心', icon: BookOpenCheck },
  { id: 'exam', label: '全真模考', icon: FileClock },
  { id: 'review', label: '错题与收藏', icon: BookmarkCheck },
  { id: 'bank', label: '题库与同步', icon: FolderUp },
  { id: 'download', label: '三端下载', icon: Smartphone },
  { id: 'me', label: '我的与皮肤', icon: User },
];

const MOBILE_ITEMS: Array<{ id: NavTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'practice', label: '刷题', icon: BookOpenCheck },
  { id: 'review', label: '错题', icon: BookmarkCheck },
  { id: 'me', label: '我的', icon: User },
];

export const AppShell: React.FC<AppShellProps> = ({
  currentTheme,
  onCycleTheme,
  fxEnabled,
  onToggleFx,
  onLogoEasterEgg,
  children,
}) => {
  const { activeTab, setActiveTab, activeWrongIds, dueReviewIds, streakDays, todayCount } = useAppState();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--bg)] text-[var(--text-primary)]">
      {/* PC & 平板左侧固定导航栏 */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-[272px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md sticky top-0 h-screen px-4 py-6 justify-between">
        <div className="space-y-6">
          <div className="px-2">
            <BrandLogo
              size="md"
              subtitle="16套皮肤 · 2027元旦版"
              onSecretEasterEgg={onLogoEasterEgg}
            />
          </div>

          <nav className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const badge =
                item.id === 'review' && activeWrongIds.length > 0
                  ? activeWrongIds.length
                  : item.id === 'home' && dueReviewIds.length > 0
                    ? dueReviewIds.length
                    : null;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[14px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-soft)] text-[var(--brand)] shadow-[inset_0_0_0_1px_var(--brand-border)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-[18px] h-[18px]" />
                    <span>{item.label}</span>
                  </span>
                  {badge !== null && (
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        item.id === 'review'
                          ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                          : 'bg-[var(--amber-soft)] text-[var(--amber)]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 底部今日轻卡片 + 一键换肤 & 星光飘落开关 */}
        <div className="space-y-2.5 pt-4 border-t border-[var(--border)]">
          <div className="px-3.5 py-3 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <div className="text-[11.5px] text-[var(--text-muted)]">今日已刷</div>
              <div className="text-[18px] font-semibold text-[var(--text-primary)] leading-tight mt-0.5 tabular-nums">
                {todayCount} <span className="text-[12px] font-normal text-[var(--text-muted)]">题</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--amber-soft)] text-[var(--amber)] text-[12px] font-semibold">
              <Flame className="w-3.5 h-3.5" />
              <span>{streakDays} 天</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onCycleTheme}
              className="flex-1 min-w-0 flex items-center justify-between px-3 py-2.5 rounded-2xl border border-[var(--border)] hover:bg-[var(--bg-subtle)] text-[12.5px] text-[var(--text-secondary)] transition-colors cursor-pointer"
              title="循环切换 16 套皮肤"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                  style={{ backgroundColor: currentTheme.accentPreview }}
                />
                <span className="truncate">{currentTheme.name}</span>
              </span>
              <span className="text-[11px] text-[var(--text-muted)] shrink-0 ml-1">换肤</span>
            </button>

            <button
              onClick={onToggleFx}
              className={`p-2.5 rounded-2xl border transition-colors cursor-pointer ${
                fxEnabled
                  ? 'bg-[var(--brand-soft)] border-[var(--brand-border)] text-[var(--brand)]'
                  : 'border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
              }`}
              title={fxEnabled ? '关闭元旦金箔星光飘落' : '开启元旦金箔星光飘落'}
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 手机端顶部极简微磨砂栏 */}
      <header className="md:hidden sticky top-0 z-30 safe-top bg-[var(--bg)]/86 backdrop-blur-lg border-b border-[var(--border)]/80 px-4 py-2.5 flex items-center justify-between">
        <BrandLogo
          size="sm"
          subtitle="双科目 · 16套皮肤"
          onSecretEasterEgg={onLogoEasterEgg}
        />
        <div className="flex items-center gap-1.5">
          <button
            onClick={onToggleFx}
            className={`p-2 rounded-xl border transition-colors ${
              fxEnabled
                ? 'bg-[var(--brand-soft)] border-[var(--brand-border)] text-[var(--brand)]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)]'
            }`}
            aria-label="切换星光飘落"
            title="星光飘落特效开关"
          >
            <Sparkles className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTab('download')}
            className={`p-2 rounded-xl border ${
              activeTab === 'download'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--brand)]'
            }`}
            aria-label="三端下载"
            title="下载安装包"
          >
            <Smartphone className="w-4 h-4" />
          </button>
          <button
            onClick={onCycleTheme}
            className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)]"
            aria-label="切换皮肤"
            title={`当前：${currentTheme.name}`}
          >
            <Palette className="w-4 h-4 text-[var(--brand)]" />
          </button>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="flex-1 min-w-0 pb-28 md:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-8">
          {children}
        </div>
      </main>

      {/* 手机端悬浮微磨砂圆角岛 */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 pointer-events-none px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <nav
          className="pointer-events-auto max-w-md mx-auto rounded-[26px] bg-[var(--surface)]/86 backdrop-blur-xl border border-[var(--border)]/90 px-2.5 py-1.5"
          style={{ boxShadow: 'var(--shadow-float)' }}
        >
          <div className="grid grid-cols-4 gap-1">
            {MOBILE_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                activeTab === item.id ||
                (item.id === 'me' &&
                  (activeTab === 'exam' ||
                    activeTab === 'bank' ||
                    activeTab === 'download' ||
                    activeTab === 'admin'));
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex flex-col items-center justify-center py-1.5 rounded-[20px] transition-all duration-200 ${
                    active
                      ? 'bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Icon className={`w-[19px] h-[19px] transition-transform ${active ? 'scale-105' : ''}`} />
                  <span className="text-[11px] font-medium mt-0.5 leading-none">{item.label}</span>
                  {item.id === 'review' && activeWrongIds.length > 0 && (
                    <span className="absolute top-1.5 right-5 w-2 h-2 rounded-full bg-[var(--danger)] ring-2 ring-[var(--surface)]" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
