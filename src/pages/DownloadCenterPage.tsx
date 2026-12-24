import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  Monitor,
  Apple,
  Download,
  CheckCircle2,
  Share,
  Sparkles,
  Copy,
  Check,
  ShieldCheck,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { detectDeviceOS, downloadIosMobileConfig, type DetectedOS } from '../services/iosProfile';
import { useAppState } from '../hooks/useAppState';
import { BrandLogo } from '../components/BrandLogo';
import { trackDownloadEvent } from '../services/downloadTracker';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const RELEASE_BASE = 'https://github.com/w15092373892-crypto/fulaiming/releases/latest/download';
const ANDROID_APK_URL = `${RELEASE_BASE}/naifrog-shua-android.apk`;
const WINDOWS_EXE_URL = `${RELEASE_BASE}/naifrog-shua-windows.exe`;
const RELEASES_PAGE_URL = 'https://github.com/w15092373892-crypto/fulaiming/releases/latest';

function detectBrowserName(): { id: string; label: string; isInApp: boolean; isQuarkOrUc: boolean } {
  if (typeof navigator === 'undefined') {
    return { id: 'other', label: '浏览器', isInApp: false, isQuarkOrUc: false };
  }
  const ua = navigator.userAgent || '';
  if (/MicroMessenger/i.test(ua)) return { id: 'wechat', label: '微信内置浏览器', isInApp: true, isQuarkOrUc: false };
  if (/QQ\//i.test(ua) && !/MQQBrowser/i.test(ua)) {
    return { id: 'qq', label: 'QQ 内置浏览器', isInApp: true, isQuarkOrUc: false };
  }
  if (/Quark/i.test(ua)) return { id: 'quark', label: '夸克浏览器', isInApp: false, isQuarkOrUc: true };
  if (/UCBrowser|UBrowser/i.test(ua)) return { id: 'uc', label: 'UC 浏览器', isInApp: false, isQuarkOrUc: true };
  if (/EdgA|Edg\//i.test(ua)) return { id: 'edge', label: 'Edge 浏览器', isInApp: false, isQuarkOrUc: false };
  if (/Chrome/i.test(ua)) return { id: 'chrome', label: 'Chrome 浏览器', isInApp: false, isQuarkOrUc: false };
  if (/Safari/i.test(ua)) return { id: 'safari', label: 'Safari 浏览器', isInApp: false, isQuarkOrUc: false };
  return { id: 'other', label: '当前浏览器', isInApp: false, isQuarkOrUc: false };
}

export const DownloadCenterPage: React.FC = () => {
  const { showToast } = useAppState();
  const [os] = useState<DetectedOS>(() => detectDeviceOS());
  const [browser] = useState(() => detectBrowserName());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadingIos, setDownloadingIos] = useState(false);

  const currentUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://w15092373892-crypto.github.io/fulaiming/';

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const handleInstallPwa = async () => {
    void trackDownloadEvent({
      platform: 'pwa_install',
      os,
      browser: browser.label,
      sourceUrl: currentUrl,
      isStandalone,
    });
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const res = await deferredPrompt.userChoice;
      if (res.outcome === 'accepted') {
        showToast('已成功安装「奶蛙刷刷乐」到桌面！', 'brand');
        setDeferredPrompt(null);
      }
      return;
    }
    if (browser.isQuarkOrUc) {
      showToast('夸克/UC 请点底部「≡」→「工具箱」→「添加桌面」', 'amber');
    } else if (browser.isInApp) {
      showToast('请点右上角「⋯」选择「在浏览器打开」后再安装', 'amber');
    } else {
      showToast('请点击浏览器菜单中的「安装应用 / 添加到主屏幕」', 'amber');
    }
  };

  const handleDownloadIosProfile = async () => {
    try {
      setDownloadingIos(true);
      void trackDownloadEvent({
        platform: 'ios_profile',
        os,
        browser: browser.label,
        sourceUrl: currentUrl,
        isStandalone,
      });
      await downloadIosMobileConfig(currentUrl);
      showToast('已下载：请前往 iPhone「设置 → 已下载描述文件」安装', 'brand');
    } catch {
      showToast('生成失败，请直接使用 Safari 底部分享 → 添加到主屏幕', 'danger');
    } finally {
      setDownloadingIos(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      showToast('已复制永久链接，发到手机浏览器直接打开', 'brand');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('复制失败，请手动复制浏览器地址栏链接', 'neutral');
    }
  };

  const osLabelMap: Record<DetectedOS, string> = {
    ios: 'iPhone / iPad (iOS)',
    android: 'Android 安卓设备',
    windows: 'Windows 电脑',
    macos: 'macOS 电脑',
    other: '当前设备',
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* 微信 / QQ 内置浏览器智能提醒 */}
      {browser.isInApp && (
        <div className="paper-card p-4 border-[var(--amber-border)] bg-[var(--amber-soft)]/75 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[var(--amber)] shrink-0 mt-0.5" />
          <div className="text-[13.5px] leading-relaxed text-[var(--text-primary)]">
            检测到你正在使用 <strong>{browser.label}</strong>，它可能会拦截直接下载安装包。
            <br />
            请点击屏幕右上角 <strong>「⋯」→「在默认浏览器打开」</strong>，即可直接下载安装！
          </div>
        </div>
      )}

      {/* 头部横幅 */}
      <section className="paper-card p-6 sm:p-7 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 -right-12 w-64 h-64 rounded-full blur-3xl opacity-60"
          style={{ background: 'radial-gradient(circle, var(--aura-glow) 0%, transparent 70%)' }}
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <BrandLogo size="lg" subtitle="全浏览器适配 · 免登录直链下载 · 离线畅刷" />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-2.5 py-1 rounded-full bg-[var(--brand-soft)] text-[var(--brand)]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{osLabelMap[os]} · {browser.label}</span>
              </span>
              {isStandalone && (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium px-2.5 py-1 rounded-full bg-[var(--amber-soft)] text-[var(--amber)]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>当前已是独立 App 模式</span>
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleCopyUrl}
            className="option-press shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[13.5px] font-medium text-[var(--text-primary)] cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[var(--brand)]" /> : <Copy className="w-4 h-4 text-[var(--brand)]" />}
            <span>{copied ? '已复制链接' : '复制链接发给同学'}</span>
          </button>
        </div>
      </section>

      {/* 三端直接下载卡片 */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ① Android 安卓版（免登录直链 .apk） */}
        <div
          className={`paper-card p-6 flex flex-col justify-between gap-5 ${
            os === 'android' ? 'ring-2 ring-[var(--brand)] border-[var(--brand)]' : ''
          }`}
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              {os === 'android' ? (
                <span className="text-[11.5px] font-semibold px-2.5 py-1 rounded-full bg-[var(--brand)] text-white">
                  推荐当前设备
                </span>
              ) : (
                <span className="text-[11.5px] text-[var(--text-muted)]">安卓手机 / 平板</span>
              )}
            </div>

            <div>
              <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">Android 安卓版</h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                兼容夸克、UC、Chrome、Edge、手机自带浏览器，点击下方即可<strong>免登录直接下载 `.apk` 安装包</strong>。
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-3.5 space-y-1.5 text-[12.5px] text-[var(--text-secondary)]">
              <div className="font-semibold text-[var(--text-primary)]">各浏览器安装提示</div>
              <p>· <strong>微信/QQ</strong>：先点右上角 ⋯ → 在浏览器打开</p>
              <p>· <strong>夸克/UC/自带</strong>：点下方下载 APK，或菜单「添加桌面」</p>
            </div>
          </div>

          <div className="space-y-2">
            <a
              href={ANDROID_APK_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                void trackDownloadEvent({
                  platform: 'android_apk',
                  os,
                  browser: browser.label,
                  sourceUrl: currentUrl,
                  isStandalone,
                })
              }
              className="option-press w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium no-underline"
            >
              <Download className="w-4 h-4" />
              <span>直接下载 Android (.apk)</span>
            </a>
            <button
              onClick={handleInstallPwa}
              className="option-press w-full py-2 px-4 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)] text-[12.5px] font-medium cursor-pointer"
            >
              或者：添加桌面快捷版（无需下载）
            </button>
          </div>
        </div>

        {/* ② iOS 苹果版 */}
        <div
          className={`paper-card p-6 flex flex-col justify-between gap-5 ${
            os === 'ios' ? 'ring-2 ring-[var(--brand)] border-[var(--brand)]' : ''
          }`}
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center">
                <Apple className="w-5 h-5" />
              </div>
              {os === 'ios' ? (
                <span className="text-[11.5px] font-semibold px-2.5 py-1 rounded-full bg-[var(--brand)] text-white">
                  推荐当前设备
                </span>
              ) : (
                <span className="text-[11.5px] text-[var(--text-muted)]">iPhone / iPad</span>
              )}
            </div>

            <div>
              <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">iOS 苹果版</h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                免签名、永不过期、自动更新题库！点击生成桌面描述文件或用 Safari 添加主屏幕即可获得全屏 App。
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-3.5 space-y-1.5 text-[12.5px] text-[var(--text-secondary)]">
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Share className="w-3.5 h-3.5 text-[var(--brand)]" />
                <span>Safari 3 秒添加（最推荐）</span>
              </div>
              <p>用自带 <strong>Safari</strong> 打开 → 点底部「分享」→「添加到主屏幕」。</p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleDownloadIosProfile}
              disabled={downloadingIos}
              className="option-press w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-60 text-white text-[13.5px] font-medium cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingIos ? '正在生成描述文件...' : '下载 iOS 桌面描述文件'}</span>
            </button>
            <p className="text-[11.5px] text-center text-[var(--text-muted)]">
              下载后前往「设置 → 已下载描述文件」点安装
            </p>
          </div>
        </div>

        {/* ③ Windows 电脑版（免登录直链 .exe） */}
        <div
          className={`paper-card p-6 flex flex-col justify-between gap-5 ${
            os === 'windows' ? 'ring-2 ring-[var(--brand)] border-[var(--brand)]' : ''
          }`}
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center">
                <Monitor className="w-5 h-5" />
              </div>
              {os === 'windows' ? (
                <span className="text-[11.5px] font-semibold px-2.5 py-1 rounded-full bg-[var(--brand)] text-white">
                  推荐当前设备
                </span>
              ) : (
                <span className="text-[11.5px] text-[var(--text-muted)]">Windows 10 / 11</span>
              )}
            </div>

            <div>
              <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">Windows 电脑版</h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                宽屏三栏布局 + 键盘快捷键流，点击直接下载免安装绿色 `.exe`，发给同学双击即开。
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-3.5 space-y-1.5 text-[12.5px] text-[var(--text-secondary)]">
              <div className="font-semibold text-[var(--text-primary)]">快捷操作</div>
              <p>
                <kbd className="font-mono px-1 rounded bg-[var(--bg-subtle)]">A-E</kbd> 选答案 ·{' '}
                <kbd className="font-mono px-1 rounded bg-[var(--bg-subtle)]">Enter</kbd> 下一题 ·{' '}
                <kbd className="font-mono px-1 rounded bg-[var(--bg-subtle)]">S</kbd> 收藏
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <a
              href={WINDOWS_EXE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                void trackDownloadEvent({
                  platform: 'windows_exe',
                  os,
                  browser: browser.label,
                  sourceUrl: currentUrl,
                  isStandalone,
                })
              }
              className="option-press w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium no-underline"
            >
              <Download className="w-4 h-4" />
              <span>直接下载 Windows (.exe)</span>
            </a>
            <a
              href={RELEASES_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                void trackDownloadEvent({
                  platform: 'releases_page',
                  os,
                  browser: browser.label,
                  sourceUrl: currentUrl,
                  isStandalone,
                })
              }
              className="option-press w-full flex items-center justify-center gap-1 py-2 px-4 rounded-xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)] text-[12.5px] font-medium no-underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>打不开直链？前往发布页下载</span>
            </a>
          </div>
        </div>
      </section>

      <section className="paper-card p-5 flex items-start gap-3.5 text-[13px] text-[var(--text-secondary)]">
        <ShieldCheck className="w-5 h-5 text-[var(--brand)] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="text-[var(--text-primary)]">温馨提示：</strong>
          所有下载链接均为免登录公开直链（托管于 GitHub Releases）；如果国内部分网络直连 GitHub 较慢，可开启加速或直接使用<strong>浏览器桌面版（iOS Safari / 安卓夸克添加桌面）</strong>，题库和体验完全一致，且每次更新自动同步！
        </div>
      </section>
    </div>
  );
};
