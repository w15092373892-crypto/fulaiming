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
  Sparkles,
  Gift,
  BarChart3,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAppState } from '../hooks/useAppState';
import { getCountdownDays } from '../services/storage';
import type { ThemeId, ThemeMeta } from '../hooks/useTheme';

interface MePageProps {
  themes: ThemeMeta[];
  themeId: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
  fxEnabled: boolean;
  onToggleFx: () => void;
  newYearBadgeUnlocked: boolean;
  onOpenNewYearEgg: () => void;
}

export const MePage: React.FC<MePageProps> = ({
  themes,
  themeId,
  onSelectTheme,
  fxEnabled,
  onToggleFx,
  newYearBadgeUnlocked,
  onOpenNewYearEgg,
}) => {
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

  const festiveThemes = themes.filter((t) => t.isFestive);
  const lightThemes = themes.filter((t) => !t.isFestive && !t.isDark);
  const darkThemes = themes.filter((t) => !t.isFestive && t.isDark);

  const renderThemeGrid = (list: ThemeMeta[]) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
      {list.map((t) => {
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
            {/* 预览色卡：元旦限定专属金丝描边 + 顶部流光细条 */}
            <div
              className="relative h-12 rounded-xl p-2 flex items-end justify-between mb-2 overflow-hidden border"
              style={{
                backgroundColor: t.bgPreview,
                borderColor: t.edgePreview || 'rgba(0,0,0,0.08)',
              }}
            >
              {t.isFestive && (
                <div
                  className="pointer-events-none absolute top-0 left-2 right-2 h-[2px] rounded-full opacity-90"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${t.edgePreview || t.accentPreview}, transparent)`,
                  }}
                />
              )}
              <div className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full shadow-xs" style={{ backgroundColor: t.accentPreview }} />
                <span className="w-4 h-4 rounded-full border border-black/5" style={{ backgroundColor: t.softPreview }} />
              </div>
              {t.isFestive ? (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                    t.isDark
                      ? 'bg-[#EBB95F] text-[#1A1612]'
                      : 'bg-[#B83B3A] text-white'
                  }`}
                >
                  元旦限定
                </span>
              ) : t.isDark ? (
                <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-white/15 text-white/85">护眼夜</span>
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-[13px] font-semibold text-[var(--text-primary)] truncate">{t.name}</span>
              {active && <Check className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" />}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5 line-clamp-1">{t.desc}</div>
          </button>
        );
      })}
    </div>
  );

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
      desc: `全库共 ${allQuestions.length} 题 · 支持 JSON/CSV 扩展与迁移`,
      icon: FolderUp,
    },
    {
      id: 'download' as const,
      title: '三端下载安装',
      desc: 'Android APK 直链 / iOS 桌面版 / Windows EXE',
      icon: Smartphone,
    },
    {
      id: 'admin' as const,
      title: '下载统计后台（管理员）',
      desc: '仅管理员登录后查看各端下载次数与趋势',
      icon: BarChart3,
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
        <div className="relative space-y-2">
          <BrandLogo size="lg" subtitle="把难啃的医学知识，温柔刷进记忆里" />
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {newYearBadgeUnlocked ? (
              <button
                onClick={onOpenNewYearEgg}
                className="option-press inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--amber-soft)] border border-[var(--amber-border)] text-[var(--amber)] text-[12px] font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>已解锁：2027 新岁锦鲤 🏮</span>
              </button>
            ) : (
              <button
                onClick={onOpenNewYearEgg}
                className="option-press inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--brand-soft)] border border-[var(--brand-border)] text-[var(--brand)] text-[12px] font-medium cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>拆开 2027 元旦盲盒解锁限定徽章</span>
              </button>
            )}
          </div>
        </div>

        <div className="relative flex items-center gap-3 text-[13px]">
          <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-center">
            <div className="text-[18px] font-semibold text-[var(--brand)] tabular-nums">{streakDays}</div>
            <div className="text-[11px] text-[var(--text-muted)]">打卡天数</div>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-center">
            <div className="text-[18px] font-semibold text-[var(--text-primary)] tabular-nums">
              {masteredWrongIds.length}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">已斩错题</div>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-center">
            <div className="text-[18px] font-semibold text-[var(--amber)] tabular-nums">
              {daysLeft > 0 ? daysLeft : 0}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">距{prefs.holidayLabel}</div>
          </div>
        </div>
      </section>

      {/* 16 套护眼皮肤分类画廊 */}
      <section className="paper-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Palette className="w-4.5 h-4.5 text-[var(--brand)]" />
            <h2 className="text-[16px] font-semibold">主题皮肤画廊（共 {themes.length} 套）</h2>
          </div>
          <button
            onClick={onToggleFx}
            className={`option-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12.5px] font-medium border cursor-pointer ${
              fxEnabled
                ? 'bg-[var(--brand-soft)] border-[var(--brand-border)] text-[var(--brand)]'
                : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-secondary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{fxEnabled ? '元旦星光飘落：已开启' : '开启元旦星光飘落'}</span>
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-[12px] font-semibold text-[var(--amber)]">
              🏮 2027 元旦限定 · 鎏金典藏（{festiveThemes.length} 套）
            </div>
            {renderThemeGrid(festiveThemes)}
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--border)]">
            <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
              ☀️ 清新日间莫兰迪（{lightThemes.length} 套）
            </div>
            {renderThemeGrid(lightThemes)}
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--border)]">
            <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
              🌙 护眼深色模式（{darkThemes.length} 套）
            </div>
            {renderThemeGrid(darkThemes)}
          </div>
        </div>
      </section>

      {/* 常用功能入口 */}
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

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 text-[14px]">
            <Palmtree className="w-4 h-4 text-[var(--brand)]" />
            <div>
              <div className="font-medium text-[var(--text-primary)]">放假倒计时目标日期</div>
              <div className="text-[12px] text-[var(--text-muted)]">首页精确到天·时·分·秒实时跳动</div>
            </div>
          </div>
          <input
            type="date"
            value={prefs.holidayDate}
            onChange={(e) => updatePreferences({ holidayDate: e.target.value })}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[13.5px] text-[var(--text-primary)] outline-none focus:border-[var(--brand)]"
          />
        </div>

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
