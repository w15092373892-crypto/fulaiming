import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { AppStateProvider, useAppState } from './hooks/useAppState';
import { useTheme } from './hooks/useTheme';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/Toast';
import {
  hasNewYearBadge,
  NewYearEggModal,
  NewYearParticlesOverlay,
} from './components/NewYearEffects';
import { HomePage } from './pages/HomePage';
import { PracticeHubPage } from './pages/PracticeHubPage';
import { QuizRunnerPage } from './pages/QuizRunnerPage';
import { ExamPage } from './pages/ExamPage';
import { ReviewPage } from './pages/ReviewPage';
import { BankManagerPage } from './pages/BankManagerPage';
import { DownloadCenterPage } from './pages/DownloadCenterPage';
import { MePage } from './pages/MePage';

// 按需懒加载管理后台（含 Firebase Auth/Firestore），大幅瘦身首屏 JS
const AdminStatsPage = React.lazy(() =>
  import('./pages/AdminStatsPage').then((m) => ({ default: m.AdminStatsPage }))
);

const MainRouter: React.FC = () => {
  const { activeTab, setActiveTab, session, showToast } = useAppState();
  const {
    themeId,
    setThemeId,
    currentTheme,
    themes,
    cycleTheme,
    festiveFxEnabled,
    setFestiveFxEnabled,
  } = useTheme();
  const [eggModalOpen, setEggModalOpen] = useState(false);
  const [eggSource, setEggSource] = useState<'bell' | 'logo'>('bell');
  const [fxBurst, setFxBurst] = useState(false);
  const [nyBadge, setNyBadge] = useState<boolean>(() => hasNewYearBadge());

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#admin') {
        setActiveTab('admin');
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [setActiveTab]);

  const triggerBurst = useCallback(() => {
    setFxBurst(true);
    window.setTimeout(() => setFxBurst(false), 4500);
  }, []);

  const openEggFromBell = useCallback(() => {
    setEggSource('bell');
    setEggModalOpen(true);
    triggerBurst();
  }, [triggerBurst]);

  const openEggFromLogo = useCallback(() => {
    setEggSource('logo');
    setEggModalOpen(true);
    triggerBurst();
    showToast('🏮 你发现了隐藏彩蛋！2027 元旦快乐！', 'amber');
  }, [triggerBurst, showToast]);

  const toggleFx = useCallback(() => {
    setFestiveFxEnabled((prev) => {
      const next = !prev;
      showToast(next ? '✨ 已开启元旦金箔星光飘落' : '已关闭星光飘落特效', 'neutral');
      return next;
    });
  }, [setFestiveFxEnabled, showToast]);

  const themeToastLabels: Record<string, string> = {
    'ny-cinnabar': '🏮 已换上「朱砂鎏金」',
    'ny-firework': '🎆 已换上「跨年烟火夜」',
    'ny-plum': '🌸 已换上「岁朝梅雪」',
    'ny-amber': '✨ 已换上「琥珀新岁」',
  };

  return (
    <>
      <NewYearParticlesOverlay
        enabled={festiveFxEnabled}
        burst={fxBurst}
        themeId={themeId}
        isDark={currentTheme.isDark}
      />

      {session ? (
        <QuizRunnerPage />
      ) : (
        <AppShell
          currentTheme={currentTheme}
          onCycleTheme={cycleTheme}
          fxEnabled={festiveFxEnabled}
          onToggleFx={toggleFx}
          onLogoEasterEgg={openEggFromLogo}
        >
          {activeTab === 'home' && (
            <HomePage onOpenNewYearEgg={openEggFromBell} newYearBadgeUnlocked={nyBadge} />
          )}
          {activeTab === 'practice' && <PracticeHubPage />}
          {activeTab === 'exam' && <ExamPage />}
          {activeTab === 'review' && <ReviewPage />}
          {activeTab === 'bank' && <BankManagerPage />}
          {activeTab === 'download' && <DownloadCenterPage />}
          {activeTab === 'admin' && (
            <Suspense
              fallback={
                <div className="paper-card p-10 text-center text-[14px] text-[var(--text-muted)]">
                  正在加载管理员统计后台...
                </div>
              }
            >
              <AdminStatsPage />
            </Suspense>
          )}
          {activeTab === 'me' && (
            <MePage
              themes={themes}
              themeId={themeId}
              onSelectTheme={setThemeId}
              fxEnabled={festiveFxEnabled}
              onToggleFx={toggleFx}
              newYearBadgeUnlocked={nyBadge}
              onOpenNewYearEgg={openEggFromBell}
            />
          )}
        </AppShell>
      )}

      <NewYearEggModal
        open={eggModalOpen}
        onClose={() => setEggModalOpen(false)}
        onSelectTheme={(id) => {
          setThemeId(id);
          showToast(themeToastLabels[id] || '已切换主题皮肤', 'brand');
        }}
        onToggleFx={toggleFx}
        fxEnabled={festiveFxEnabled}
        onUnlockBadge={() => setNyBadge(true)}
        triggerSource={eggSource}
      />

      <ToastContainer />
    </>
  );
};

export function App() {
  return (
    <AppStateProvider>
      <MainRouter />
    </AppStateProvider>
  );
}

export default App;
