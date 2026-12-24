import React from 'react';
import {
  Home,
  BookOpenCheck,
  FileClock,
  BookmarkCheck,
  FolderUp,
  Smartphone,
  Sun,
  Moon,
  Monitor,
  Flame,
} from 'lucide-react';
import type { NavTab } from '../types/quiz';
import { BrandLogo } from './BrandLogo';
import { useAppState } from '../hooks/useAppState';
import type { ThemePreference } from '../hooks/useTheme';

interface AppShellProps {
  themePref: ThemePreference;
  onCycleTheme: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'home', label: '学习概览', shortLabel: '首页', icon: Home },
  { id: 'practice', label: '刷题中心', shortLabel: '刷题', icon: BookOpenCheck },
  { id: 'exam', label: '全真模考', shortLabel: '模考', icon: FileClock },
  { id: 'review', label: '错题与收藏', shortLabel: '错题', icon: BookmarkCheck },
  { id: 'bank', label: '题库与同步', shortLabel: '题库', icon: FolderUp },
  { id: 'download', label: '三端下载', shortLabel: '下载', icon: Smartphone },
];

const MOBILE_NAV_ITEMS = NAV_ITEMS.slice(0, 5);

export const AppShell: React.FC<AppShellProps> = ({ themePref, onCycleTheme, children }) => {
  const { activeTab, setActiveTab, activeWrongIds, dueReviewIds, streakDays, todayCount } = useAppState();

  const themeIcon =
    themePref === 'light' ? (
      <Sun className="w-4 h-4" />
    ) : themePref === 'dark' ? (
      <Moon className="w-4 h-4" />
    ) : (
      <Monitor className="w-4 h-4" />
    );

  const themeText =
    themePref === 'light' ? '暖纸日间' : themePref === 'dark' ? '炭灰护眼' : '跟随系统';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--bg)] text-[var(--text-primary)]">
      {/* PC & 平板左侧固定导航栏 */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-[268px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md sticky top-0 h-screen px-4 py-6 justify-between">
        <div className="space-y-7">
          <div className="px-2">
            <BrandLogo size="md" subtitle="温润极简 · 病理学智能刷题" />
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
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
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[14.5px] font-medium transition-all cursor-pointer ${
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

        {/* 底部今日轻卡片 + 外观模式切换 */}
        <div className="space-y-3 pt-4 border-t border-[var(--border)]">
          <div className="px-3.5 py-3 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <div className="text-[11.5px] text-[var(--text-muted)]">今日已刷</div>
              <div className="text-[18px] font-semibold text-[var(--text-primary)] leading-tight mt-0.5">
                {todayCount} <span className="text-[12px] font-normal text-[var(--text-muted)]">题</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--amber-soft)] text-[var(--amber)] text-[12px] font-semibold">
              <Flame className="w-3.5 h-3.5" />
              <span>{streakDays} 天</span>
            </div>
          </div>

          <button
            onClick={onCycleTheme}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border border-[var(--border)] hover:bg-[var(--bg-subtle)] text-[13px] text-[var(--text-secondary)] transition-colors cursor-pointer"
            title="点击切换外观模式（日间 / 护眼深色 / 跟随系统）"
          >
            <span className="flex items-center gap-2.5">
              {themeIcon}
              <span>外观：{themeText}</span>
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">切换</span>
          </button>
        </div>
      </aside>

      {/* 手机端顶部精简栏 */}
      <header className="md:hidden sticky top-0 z-30 safe-top bg-[var(--bg)]/88 backdrop-blur-md border-b border-[var(--border)] px-4 py-2.5 flex items-center justify-between">
        <BrandLogo size="sm" subtitle="第1-5章 · 互动题库" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('download')}
            className={`px-2.5 py-1.5 rounded-xl text-[12px] font-medium border flex items-center gap-1 ${
              activeTab === 'download'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)]'
            }`}
            aria-label="三端安装下载"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>装App</span>
          </button>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--amber-soft)] text-[var(--amber)] text-[12px] font-semibold">
            <Flame className="w-3.5 h-3.5" />
            <span>{streakDays}天</span>
          </div>
          <button
            onClick={onCycleTheme}
            className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)]"
            aria-label="切换深浅色模式"
          >
            {themeIcon}
          </button>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          {children}
        </div>
      </main>

      {/* 手机端底部固定导航栏 */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 safe-bottom bg-[var(--surface)]/92 backdrop-blur-lg border-t border-[var(--border)] px-2 pt-1.5">
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  active ? 'text-[var(--brand)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition-colors ${
                    active ? 'bg-[var(--brand-soft)]' : ''
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" />
                </div>
                <span className="text-[11px] font-medium mt-0.5">{item.shortLabel}</span>
                {item.id === 'review' && activeWrongIds.length > 0 && (
                  <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-[var(--danger)]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
