import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  Monitor,
  Apple,
  Download,
  CheckCircle2,
  Share,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { detectDeviceOS, downloadIosMobileConfig, type DetectedOS } from '../services/iosProfile';
import { useAppState } from '../hooks/useAppState';
import { BrandLogo } from '../components/BrandLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const DownloadCenterPage: React.FC = () => {
  const { showToast } = useAppState();
  const [os] = useState<DetectedOS>(() => detectDeviceOS());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadingIos, setDownloadingIos] = useState(false);

  const currentUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://w15092373892-crypto.github.io/fulaiming/';
  const isLocalhost = /localhost|127\.0\.0\.1/.test(currentUrl);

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
    if (!deferredPrompt) {
      showToast('请点击浏览器右上角菜单中的「安装应用 / 添加到主屏幕」', 'amber');
      return;
    }
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === 'accepted') {
      showToast('已成功安装「病理刷刷乐」到桌面！', 'brand');
      setDeferredPrompt(null);
    }
  };

  const handleDownloadIosProfile = async () => {
    try {
      setDownloadingIos(true);
      await downloadIosMobileConfig(currentUrl || 'https://pathology-shua.vercel.app');
      showToast('描述文件已下载：请前往 iPhone「设置 → 已下载描述文件」点击安装', 'brand');
    } catch {
      showToast('生成描述文件失败，请直接使用 Safari 添加到主屏幕', 'danger');
    } finally {
      setDownloadingIos(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast('已复制当前访问链接，可直接发送到手机打开', 'brand');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('复制失败，请手动复制浏览器地址栏链接', 'neutral');
    }
  };

  const osLabelMap: Record<DetectedOS, string> = {
    ios: 'iPhone / iPad (iOS)',
    android: 'Android 手机 / 平板',
    windows: 'Windows 电脑',
    macos: 'macOS 电脑',
    other: '当前设备',
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* 头部横幅 */}
      <section className="paper-card p-6 sm:p-7 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 -right-12 w-64 h-64 rounded-full blur-3xl opacity-60"
          style={{ background: 'radial-gradient(circle, var(--aura-glow) 0%, transparent 70%)' }}
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <BrandLogo size="lg" subtitle="全端统一题库 · 离线畅刷 · 自动适配屏幕" />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-2.5 py-1 rounded-full bg-[var(--brand-soft)] text-[var(--brand)]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>已识别当前设备：{osLabelMap[os]}</span>
              </span>
              {isStandalone && (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium px-2.5 py-1 rounded-full bg-[var(--amber-soft)] text-[var(--amber)]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>当前已以独立客户端模式运行</span>
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleCopyUrl}
            className="option-press shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--bg)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] text-[13.5px] font-medium text-[var(--text-primary)] cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[var(--brand)]" /> : <Copy className="w-4 h-4 text-[var(--brand)]" />}
            <span>{copied ? '已复制链接' : '复制线上链接发给手机'}</span>
          </button>
        </div>
      </section>

      {isLocalhost && (
        <div className="rounded-2xl px-4 py-3 bg-[var(--amber-soft)] border border-[var(--amber-border)] text-[13px] text-[var(--text-secondary)]">
          提示：当前正在本地地址（{currentUrl}）预览；部署至线上 HTTPS 域名后，手机扫码/点开链接即可一键安装并离线使用。
        </div>
      )}

      {/* 三端客户端卡片 */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ① iOS 版本 */}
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
              <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">iOS 版</h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                专属全屏桌面应用，带萌犬 App 图标，无需 App Store 审核，永不过期，支持断网刷题。
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-3.5 space-y-2 text-[12.5px] text-[var(--text-secondary)]">
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Share className="w-3.5 h-3.5 text-[var(--brand)]" />
                <span>方式一：Safari 3 秒添加（最推荐）</span>
              </div>
              <ol className="list-decimal pl-4 space-y-1 leading-relaxed">
                <li>用 iPhone 自带 <strong>Safari</strong> 打开本页面</li>
                <li>点底部中央 <strong>分享图标</strong>（方框向上箭头）</li>
                <li>下滑点击 <strong>「添加到主屏幕」</strong> 即可</li>
              </ol>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleDownloadIosProfile}
              disabled={downloadingIos}
              className="option-press w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-60 text-white text-[13.5px] font-medium cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingIos ? '正在生成描述文件...' : '方式二：下载 iOS 桌面描述文件'}</span>
            </button>
            <p className="text-[11.5px] text-center text-[var(--text-muted)]">
              下载后打开「设置 → 已下载描述文件」安装即可生成桌面图标
            </p>
          </div>
        </div>

        {/* ② Android 版本 */}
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
                支持 Chrome / Edge 一键安装全屏桌面 App，项目同时已内置标准 Capacitor 原生 Android 工程，支持云端一键构建独立 APK。
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-3.5 space-y-2 text-[12.5px] text-[var(--text-secondary)]">
              <div className="font-semibold text-[var(--text-primary)]">安卓体验特性</div>
              <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                <li>单栏卡片布局 + 底部安全区导航</li>
                <li>支持左右滑动手势切题、双指放大病理图</li>
                <li>离线 Service Worker 缓存，无网也能背题</li>
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleInstallPwa}
              className="option-press w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{deferredPrompt ? '一键安装安卓桌面版' : '安装安卓独立应用 (PWA)'}</span>
            </button>
            <p className="text-[11.5px] text-center text-[var(--text-muted)]">
              也可通过项目 GitHub Actions 一键构建标准 .apk 安装包
            </p>
          </div>
        </div>

        {/* ③ Windows 版本 */}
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
              <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">Windows 桌面版</h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                左侧导航 + 中央宽屏答题 + 右侧可折叠答题卡笔记，支持全套键盘快捷键高效刷题。提供免安装独立 `.exe` 与桌面 PWA 两种形态。
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-3.5 space-y-2 text-[12.5px] text-[var(--text-secondary)]">
              <div className="font-semibold text-[var(--text-primary)]">电脑端专属键盘流</div>
              <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                <li>
                  <kbd className="font-mono px-1 rounded bg-[var(--bg-subtle)]">A-E</kbd> /{' '}
                  <kbd className="font-mono px-1 rounded bg-[var(--bg-subtle)]">1-5</kbd> 急速选答案
                </li>
                <li>
                  <kbd className="font-mono px-1 rounded bg-[var(--bg-subtle)]">Enter</kbd> /{' '}
                  <kbd className="font-mono px-1 rounded bg-[var(--bg-subtle)]">Space</kbd> 下一题，
                  <kbd className="font-mono px-1 rounded bg-[var(--bg-subtle)]">S</kbd> 收藏
                </li>
                <li>本地已通过 Electron 打包出免安装 `.exe` 客户端</li>
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleInstallPwa}
              className="option-press w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[13.5px] font-medium cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{deferredPrompt ? '一键安装 Windows 桌面 App' : '通过 Edge / Chrome 安装桌面版'}</span>
            </button>
            <p className="text-[11.5px] text-center text-[var(--text-muted)]">
              Edge / Chrome 地址栏右侧点「安装图标」即可固定到任务栏
            </p>
          </div>
        </div>
      </section>

      {/* 安全与离线说明 */}
      <section className="paper-card p-5 flex items-start gap-3.5 text-[13px] text-[var(--text-secondary)]">
        <ShieldCheck className="w-5 h-5 text-[var(--brand)] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="text-[var(--text-primary)]">跨端数据迁移小贴士：</strong>
          三个版本默认均采用本机离线持久化存储（断网可正常刷题与记录错题）。在更换设备（如从 Windows 电脑切到 iPhone）时，只需在「题库与同步」页面点击「导出学习备份」JSON 文件并导入另一端，即可无损迁移全部打卡热力图、错题斩题进度与个人笔记。
        </div>
      </section>
    </div>
  );
};
