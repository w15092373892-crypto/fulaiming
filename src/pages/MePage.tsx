import React from 'react';
import {
  Palette,
  FileClock,
  FolderUp,
  Smartphone,
  Palmtree,
  Type,
  Zap,
  ChevronRight,
  Check,
  Target,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAppState } from '../hooks/useAppState';
import { getCountdownDays } from '../services/storage';
import type { ThemeId, ThemeMeta } from '../hooks/useTheme';

interface MePageProps {
  themes: ThemeMeta[];
  themeId: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
}

export const MePage: React.FC<MePageProps> = ({ themes, themeId, onSelectTheme }) => {
  const {
    allQuestions,
    userData,
    updatePreferences,
    setActiveTab,
    streakDays,
    masteredWrongIds,
    showToast,
  } = useAppState();

  const prefs = userData.preferences;
  const daysLeft = getCountdownDays(prefs.holidayDate);

  const shortcuts = [
    {
      id: 'exam' as const,
      title: '全真模拟测试',
      desc: '自定义组卷 · 倒计时考场 · 成绩单复盘',
      icon: FileClock,
    },
    {
      id: 'bank' as const,
      title: '题库管理与备份',
      desc: `内置与扩展共 ${allQuestions.length} 题 · 支持 JSON/CSV 导入`,
      icon: FolderUp,
    },
    {
      id: 'download' as const,
      title: '三端下载安装',
      desc: 'iOS 桌面版 / 安卓 APK / Windows 独立 EXE',
      icon: Smartphone,
    },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* 个人名片头卡 */}
      <section className="paper-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 -right-12 w-60 h-60 rounded-full blur-3xl opacity-55"
          style={{ background: 'radial-gradient(circle, var(--aura-glow) 0%, transparent 72%)' }}
        />
        <div className="relative">
          <BrandLogo size="lg" subtitle="把难啃的医学知识，温柔刷进记忆里" />
        </div>
        <div className="relative flex items-center gap-4 text-[13px]">
          <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-center">
            <div className="text-[18px] font-semibold text-[var(--brand)]">{streakDays}</div>
            <div className="text-[11px] text-[var(--text-muted)]">打卡天数</div>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-center">
            <div className="text-[18px] font-semibold text-[var(--text-primary)]">
              {masteredWrongIds.length}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">已斩错题</div>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-center">
            <div className="text-[18px] font-semibold text-[var(--amber)]">{daysLeft > 0 ? daysLeft : 0}</div>
            <div className="text-[11px] text-[var(--text-muted)]">距{prefs.holidayLabel}</div>
          </div>
        </div>
      </section>

      {/* 8 套莫兰迪护眼主题皮肤画廊 */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-4.5 h-4.5 text-[var(--brand)]" />
            <h2 className="text-[16px] font-semibold">主题皮肤（8 套护眼莫兰迪）</h2>
          </div>
          <span className="text-[12px] text-[var(--text-muted)]">点选即刻生效并记住</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {themes.map((t) => {
            const active = t.id === themeId;
            return (
              <button
                key={t.id}
                onClick={() => {
                  onSelectTheme(t.id);
                  showToast(`已切换皮肤「${t.name}」`, 'brand');
                }}
                className={`option-press text-left p-3 rounded-2xl border cursor-pointer transition-all relative ${
                  active
                    ? 'border-[var(--brand)] ring-2 ring-[var(--brand)]/25 bg-[var(--surface)]'
                    : 'border-[var(--border)] bg-[var(--bg)]/60 hover:border-[var(--border-strong)]'
                }`}
              >
                {/* 皮肤微缩色卡预览 */}
                <div
                  className="h-12 rounded-xl border border-black/8 p-2 flex items-end justify-between mb-2.5"
                  style={{ backgroundColor: t.bgPreview }}
                >
                  <div className="flex items-center gap-1">
                    <span
                      className="w-4 h-4 rounded-full shadow-xs"
                      style={{ backgroundColor: t.accentPreview }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/5"
                      style={{ backgroundColor: t.softPreview }}
                    />
                  </div>
                  {t.isDark && (
                    <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-white/15 text-white/85">
                      护眼夜
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                    {t.name}
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" />}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5 line-clamp-1">{t.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 常用功能入口（手机端 4 栏精简后收拢于此） */}
      <section className="paper-card p-2 divide-y divide-[var(--border)]">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[var(--bg-subtle)]/60 rounded-xl transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[14.5px] font-medium text-[var(--text-primary)]">{item.title}</div>
                  <div className="text-[12px] text-[var(--text-muted)] truncate mt-0.5">{item.desc}</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            </button>
          );
        })}
      </section>

      {/* 个性化学习偏好 */}
      <section className="paper-card p-5 sm:p-6 space-y-5">
        <h2 className="text-[15.5px] font-semibold">学习偏好设置</h2>

        {/* 放假倒计时设置 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 text-[14px]">
            <Palmtree className="w-4 h-4 text-[var(--brand)]" />
            <div>
              <div className="font-medium text-[var(--text-primary)]">放假倒计时日期</div>
              <div className="text-[12px] text-[var(--text-muted)]">首页显示距离该日期的剩余天数</div>
            </div>
          </div>
          <input
            type="date"
            value={prefs.holidayDate}
            onChange={(e) => updatePreferences({ holidayDate: e.target.value })}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[13.5px] text-[var(--text-primary)] outline-none focus:border-[var(--brand)]"
          />
        </div>

        {/* 每日刷题目标 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 text-[14px]">
            <Target className="w-4 h-4 text-[var(--brand)]" />
            <div>
              <div className="font-medium text-[var(--text-primary)]">每日刷题目标</div>
              <div className="text-[12px] text-[var(--text-muted)]">用于首页圆环进度条</div>
            </div>
          </div>
          <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
            {[10, 20, 30, 50].map((g) => (
              <button
                key={g}
                onClick={() => updatePreferences({ dailyGoal: g })}
                className={`px-3 py-1 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors ${
                  prefs.dailyGoal === g
                    ? 'bg-[var(--surface)] text-[var(--brand)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {g} 题
              </button>
            ))}
          </div>
        </div>

        {/* 题目字号 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 text-[14px]">
            <Type className="w-4 h-4 text-[var(--brand)]" />
            <div>
              <div className="font-medium text-[var(--text-primary)]">题目与选项字号</div>
              <div className="text-[12px] text-[var(--text-muted)]">刷题页顶部也可随时 A-/A+ 调节</div>
            </div>
          </div>
          <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
            {[
              { id: 'sm' as const, label: '紧凑' },
              { id: 'md' as const, label: '舒适' },
              { id: 'lg' as const, label: '大字' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => updatePreferences({ fontScale: opt.id })}
                className={`px-3.5 py-1 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors ${
                  prefs.fontScale === opt.id
                    ? 'bg-[var(--surface)] text-[var(--brand)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 答对自动平滑下一题 */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[14px]">
            <Zap className="w-4 h-4 text-[var(--amber)]" />
            <div>
              <div className="font-medium text-[var(--text-primary)]">答对自动丝滑下一题</div>
              <div className="text-[12px] text-[var(--text-muted)]">选对后停顿 0.65 秒柔和滑入下一题</div>
            </div>
          </div>
          <button
            onClick={() => updatePreferences({ autoAdvance: !prefs.autoAdvance })}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              prefs.autoAdvance ? 'bg-[var(--brand)]' : 'bg-[var(--border-strong)]'
            }`}
            aria-label="切换答对自动下一题"
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                prefs.autoAdvance ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>
    </div>
  );
};
