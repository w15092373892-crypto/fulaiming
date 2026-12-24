import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Copy,
  Check,
  LogOut,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Smartphone,
  Monitor,
  Apple,
  Globe,
  ExternalLink,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '../services/firebase';
import {
  PLATFORM_LABELS,
  checkIsAdmin,
  fetchDownloadStats,
  type DownloadPlatform,
  type DownloadStatsSnapshot,
} from '../services/downloadTracker';
import { useAppState } from '../hooks/useAppState';

const PLATFORM_META: Array<{
  id: DownloadPlatform;
  icon: React.FC<{ className?: string }>;
  accent: string;
}> = [
  { id: 'android_apk', icon: Smartphone, accent: 'var(--brand)' },
  { id: 'windows_exe', icon: Monitor, accent: 'var(--brand)' },
  { id: 'ios_profile', icon: Apple, accent: 'var(--amber)' },
  { id: 'pwa_install', icon: Globe, accent: 'var(--brand)' },
  { id: 'releases_page', icon: ExternalLink, accent: 'var(--text-secondary)' },
];

function formatDateTime(date: Date | null): string {
  if (!date) return '刚刚';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

function getFriendlyAuthError(err: unknown): string {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return '邮箱或密码不正确，请检查后再试。';
  }
  if (code === 'auth/invalid-email') return '邮箱格式不正确。';
  if (code === 'auth/popup-closed-by-user') return '已取消登录弹窗。';
  if (code === 'auth/unauthorized-domain') {
    return '当前域名未加入 Firebase Auth 授权域名列表，请在控制台中添加。';
  }
  if (code === 'auth/too-many-requests') return '尝试次数过多，请稍后再试。';
  if (err instanceof Error && err.message) return err.message;
  return '登录失败，请稍后重试。';
}

export const AdminStatsPage: React.FC = () => {
  const { showToast, setActiveTab } = useAppState();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [stats, setStats] = useState<DownloadStatsSnapshot | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);

  const loadStats = useCallback(async (uid: string) => {
    setLoadingStats(true);
    setStatsError('');
    try {
      const adminOk = await checkIsAdmin(uid);
      setIsAdmin(adminOk);
      if (!adminOk) {
        setStats(null);
        return;
      }
      const snapshot = await fetchDownloadStats();
      setStats(snapshot);
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'code' in err && String((err as { code: unknown }).code) === 'permission-denied'
          ? '权限不足：请确认当前账号的 UID 已添加到 Firestore 的 admins 集合中。'
          : err instanceof Error
            ? err.message
            : '读取统计数据失败';
      setStatsError(msg);
      setStats(null);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void loadStats(currentUser.uid);
      } else {
        setIsAdmin(null);
        setStats(null);
        setStatsError('');
      }
    });
    return () => unsubscribe();
  }, [loadStats]);

  const handleGoogleLogin = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      showToast('已使用 Google 账号登录', 'brand');
    } catch (err) {
      setAuthError(getFriendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
    showToast('已退出管理员账号', 'neutral');
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      showToast('已复制 UID', 'brand');
      window.setTimeout(() => setCopiedUid(false), 1800);
    } catch {
      showToast('复制失败，请手动选中复制', 'neutral');
    }
  };

  if (!isFirebaseConfigured) {
    return (
      <div className="space-y-5 animate-slide-up max-w-2xl mx-auto">
        <section className="paper-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--amber-soft)] text-[var(--amber)] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-[19px] font-semibold text-[var(--text-primary)]">下载统计后台 · 待配置 Firebase</h1>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                前端埋点与后台页面已就绪，填入你的 Firebase Web 配置后即可启用。
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-4 text-[13px] text-[var(--text-secondary)] space-y-2 leading-relaxed">
            <div className="font-semibold text-[var(--text-primary)]">启用步骤</div>
            <p>1. 复制仓库根目录的 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">.env.example</code> 为 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">.env.local</code>，填入 Firebase Web 配置。</p>
            <p>2. 在 GitHub 仓库 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">Settings → Secrets → Actions</code> 中添加同名 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">VITE_FIREBASE_*</code> 变量，这样 GitHub Pages 构建时就会自动接入。</p>
            <p>3. 在 Firebase Console 部署 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">firestore.rules</code>，启用 Auth（邮箱/密码 或 Google），并把你的管理员 UID 添加到 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">admins/{'{uid}'}</code> 集合中。</p>
          </div>

          <button
            onClick={() => setActiveTab('download')}
            className="option-press px-4 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[13px] font-medium text-[var(--text-primary)] cursor-pointer"
          >
            返回三端下载页
          </button>
        </section>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="paper-card p-10 flex items-center justify-center gap-2 text-[14px] text-[var(--text-secondary)]">
        <Loader2 className="w-4 h-4 animate-spin text-[var(--brand)]" />
        <span>正在检查登录状态...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto space-y-5 animate-slide-up">
        <section className="paper-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-[19px] font-semibold text-[var(--text-primary)]">管理员统计后台</h1>
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">仅限管理员账号登录后查看下载次数</p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] px-3 py-2"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={authBusy}
            onClick={handleGoogleLogin}
            className="option-press w-full py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[14px] font-medium cursor-pointer disabled:opacity-60"
          >
            {authBusy ? '正在登录...' : '使用 Google 账号登录'}
          </button>

          <p className="text-[11.5px] text-center text-[var(--text-muted)] leading-relaxed">
            请使用管理员 Google 账号登录。如未授予权限，登录后会显示你的 UID 用于在 Firestore 中授权。
          </p>
        </section>
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="max-w-lg mx-auto space-y-5 animate-slide-up">
        <section className="paper-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">当前账号暂无管理员权限</h1>
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">{user.email ?? user.uid}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-4 space-y-2.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
            <p>请在 Firebase Console 的 <strong>Firestore Database</strong> 中新建集合 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">admins</code>，并添加文档 ID 为下面这个 UID 的任意空文档（例如字段 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">role: "owner"</code>）：</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[12px] text-[var(--text-primary)] truncate">
                {user.uid}
              </code>
              <button
                onClick={handleCopyUid}
                className="option-press shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--brand-soft)] text-[var(--brand)] text-[12px] font-medium cursor-pointer"
              >
                {copiedUid ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUid ? '已复制' : '复制'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => void loadStats(user.uid)}
              className="option-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13px] font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>已添加，重新检查</span>
            </button>
            <button
              onClick={handleSignOut}
              className="option-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[13px] font-medium text-[var(--text-secondary)] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>退出登录</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  const maxTrend = Math.max(1, ...(stats?.dailyTrend.map((d) => d.count) ?? [1]));
  const maxBrowser = Math.max(1, ...(stats?.byBrowser.map((b) => b.count) ?? [1]));

  return (
    <div className="space-y-6 animate-slide-up">
      {/* 顶部标题栏 */}
      <section className="paper-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[19px] font-semibold text-[var(--text-primary)]">下载统计后台</h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand)]">
                <ShieldCheck className="w-3 h-3" />
                <span>管理员</span>
              </span>
            </div>
            <p className="text-[12.5px] text-[var(--text-muted)] mt-0.5">{user.email ?? user.uid}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => void loadStats(user.uid)}
            disabled={loadingStats}
            className="option-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-60 text-white text-[13px] font-medium cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingStats ? 'animate-spin' : ''}`} />
            <span>刷新</span>
          </button>
          <button
            onClick={handleSignOut}
            className="option-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[13px] font-medium text-[var(--text-secondary)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>退出</span>
          </button>
        </div>
      </section>

      {statsError && (
        <div className="paper-card p-4 border-[var(--danger-border)] bg-[var(--danger-soft)]/70 text-[var(--danger)] text-[13px]">
          {statsError}
        </div>
      )}

      {loadingStats && !stats ? (
        <div className="paper-card p-10 flex items-center justify-center gap-2 text-[14px] text-[var(--text-secondary)]">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--brand)]" />
          <span>正在加载下载统计...</span>
        </div>
      ) : stats ? (
        <>
          {/* 核心 KPI 卡片 */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="paper-card p-5">
              <div className="text-[12.5px] text-[var(--text-muted)]">累计下载点击</div>
              <div className="text-[28px] font-semibold text-[var(--brand)] tabular-nums mt-1">
                {stats.totalCount}
              </div>
              <div className="text-[11.5px] text-[var(--text-muted)] mt-1">服务端精确聚合</div>
            </div>
            <div className="paper-card p-5">
              <div className="text-[12.5px] text-[var(--text-muted)]">今日下载点击</div>
              <div className="text-[28px] font-semibold text-[var(--amber)] tabular-nums mt-1">
                {stats.todayCount}
              </div>
              <div className="text-[11.5px] text-[var(--text-muted)] mt-1">按本地日期统计</div>
            </div>
            <div className="paper-card p-5">
              <div className="text-[12.5px] text-[var(--text-muted)]">Android (.apk)</div>
              <div className="text-[28px] font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                {stats.byPlatform.android_apk}
              </div>
              <div className="text-[11.5px] text-[var(--text-muted)] mt-1">直链下载点击</div>
            </div>
            <div className="paper-card p-5">
              <div className="text-[12.5px] text-[var(--text-muted)]">Windows (.exe)</div>
              <div className="text-[28px] font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                {stats.byPlatform.windows_exe}
              </div>
              <div className="text-[11.5px] text-[var(--text-muted)] mt-1">直链下载点击</div>
            </div>
          </section>

          {/* 平台分布 */}
          <section className="paper-card p-5 sm:p-6 space-y-4">
            <h2 className="text-[15.5px] font-semibold text-[var(--text-primary)]">各端分布</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {PLATFORM_META.map(({ id, icon: Icon }) => {
                const count = stats.byPlatform[id];
                const pct = stats.totalCount > 0 ? Math.round((count / stats.totalCount) * 100) : 0;
                return (
                  <div
                    key={id}
                    className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-4 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between text-[var(--text-secondary)]">
                      <Icon className="w-4 h-4 text-[var(--brand)]" />
                      <span className="text-[11.5px] tabular-nums text-[var(--text-muted)]">{pct}%</span>
                    </div>
                    <div>
                      <div className="text-[20px] font-semibold text-[var(--text-primary)] tabular-nums">
                        {count}
                      </div>
                      <div className="text-[12px] text-[var(--text-secondary)] mt-0.5 truncate">
                        {PLATFORM_LABELS[id]}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 近 14 天趋势 + 浏览器分布 */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="paper-card p-5 sm:p-6 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[15.5px] font-semibold text-[var(--text-primary)]">近 14 天下载趋势</h2>
                {stats.truncated && (
                  <span className="text-[11.5px] text-[var(--amber)]">基于最近 {stats.sampledFrom} 条记录</span>
                )}
              </div>
              <div className="h-44 flex items-end gap-1.5 sm:gap-2 pt-4">
                {stats.dailyTrend.map((day) => {
                  const heightPct = day.count > 0 ? Math.max(8, Math.round((day.count / maxTrend) * 100)) : 3;
                  return (
                    <div key={day.dateKey} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                      <span className="text-[10px] tabular-nums text-[var(--text-muted)] h-3.5 leading-none">
                        {day.count > 0 ? day.count : ''}
                      </span>
                      <div className="w-full flex items-end justify-center h-28">
                        <div
                          className={`w-full max-w-[26px] rounded-t-lg transition-all ${
                            day.count > 0 ? 'bg-[var(--brand)]' : 'bg-[var(--border)]/70'
                          }`}
                          style={{ height: `${heightPct}%` }}
                          title={`${day.dateKey}: ${day.count} 次`}
                        />
                      </div>
                      <span className="text-[10px] tabular-nums text-[var(--text-muted)] truncate w-full text-center">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="paper-card p-5 sm:p-6 space-y-4">
              <h2 className="text-[15.5px] font-semibold text-[var(--text-primary)]">浏览器来源</h2>
              {stats.byBrowser.length === 0 ? (
                <p className="text-[13px] text-[var(--text-muted)]">暂无记录</p>
              ) : (
                <div className="space-y-3">
                  {stats.byBrowser.map((item) => (
                    <div key={item.browser} className="space-y-1">
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="text-[var(--text-primary)] truncate">{item.browser}</span>
                        <span className="tabular-nums text-[var(--text-secondary)] font-medium">{item.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--brand)]"
                          style={{ width: `${Math.max(6, Math.round((item.count / maxBrowser) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 最近下载明细 */}
          <section className="paper-card p-5 sm:p-6 space-y-4">
            <h2 className="text-[15.5px] font-semibold text-[var(--text-primary)]">最近下载记录（最多 50 条）</h2>
            {stats.recentEvents.length === 0 ? (
              <p className="text-[13px] text-[var(--text-muted)] py-4 text-center">还没有下载记录，去「三端下载」点一次试试看。</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--text-muted)] text-[12px]">
                      <th className="py-2 pr-4 font-medium">时间</th>
                      <th className="py-2 pr-4 font-medium">下载项</th>
                      <th className="py-2 pr-4 font-medium">设备系统</th>
                      <th className="py-2 pr-4 font-medium">浏览器</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]/70">
                    {stats.recentEvents.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[var(--bg-subtle)]/40">
                        <td className="py-2.5 pr-4 tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                          {formatDateTime(ev.createdAt)}
                        </td>
                        <td className="py-2.5 pr-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] text-[12px] font-medium">
                            {PLATFORM_LABELS[ev.platform]}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 text-[var(--text-primary)] whitespace-nowrap">{ev.os}</td>
                        <td className="py-2.5 pr-4 text-[var(--text-secondary)] whitespace-nowrap">{ev.browser}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
};
