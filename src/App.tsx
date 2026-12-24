import React, { useCallback, useEffect, useState } from 'react';
import { AppStateProvider, useAppState } from './hooks/useAppState';
import { useTheme } from './hooks/useTheme';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/Toast';
import {
  ChristmasEggModal,
  hasXmasBadge,
  SnowfallOverlay,
} from './components/ChristmasEffects';
import { HomePage } from './pages/HomePage';
import { PracticeHubPage } from './pages/PracticeHubPage';
import { QuizRunnerPage } from './pages/QuizRunnerPage';
import { ExamPage } from './pages/ExamPage';
import { ReviewPage } from './pages/ReviewPage';
import { BankManagerPage } from './pages/BankManagerPage';
import { DownloadCenterPage } from './pages/DownloadCenterPage';
import { MePage } from './pages/MePage';
import { AdminStatsPage } from './pages/AdminStatsPage';

const MainRouter: React.FC = () => {
  const { activeTab, setActiveTab, session, showToast } = useAppState();
  const { themeId, setThemeId, currentTheme, themes, cycleTheme, snowEnabled, setSnowEnabled } = useTheme();
  const [xmasModalOpen, setXmasModalOpen] = useState(false);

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
  const [eggSource, setEggSource] = useState<'bell' | 'logo'>('bell');
  const [snowBurst, setSnowBurst] = useState(false);
  const [xmasBadge, setXmasBadge] = useState<boolean>(() => hasXmasBadge());

  const triggerSnowBurst = useCallback(() => {
    setSnowBurst(true);
    window.setTimeout(() => setSnowBurst(false), 4500);
  }, []);

  const openEggFromBell = useCallback(() => {
    setEggSource('bell');
    setXmasModalOpen(true);
    triggerSnowBurst();
  }, [triggerSnowBurst]);

  const openEggFromLogo = useCallback(() => {
    setEggSource('logo');
    setXmasModalOpen(true);
    triggerSnowBurst();
    showToast('🎄 你发现了隐藏彩蛋！平安夜快乐！', 'amber');
  }, [triggerSnowBurst, showToast]);

  const toggleSnow = useCallback(() => {
    setSnowEnabled((prev) => {
      const next = !prev;
      showToast(next ? '❄️ 已开启圣诞轻盈飘雪' : '已关闭飘雪特效', 'neutral');
      return next;
    });
  }, [setSnowEnabled, showToast]);

  return (
    <>
      <SnowfallOverlay enabled={snowEnabled} burst={snowBurst} isDark={currentTheme.isDark} />

      {session ? (
        <QuizRunnerPage />
      ) : (
        <AppShell
          currentTheme={currentTheme}
          onCycleTheme={cycleTheme}
          snowEnabled={snowEnabled}
          onToggleSnow={toggleSnow}
          onLogoEasterEgg={openEggFromLogo}
        >
          {activeTab === 'home' && (
            <HomePage onOpenXmasEgg={openEggFromBell} xmasBadgeUnlocked={xmasBadge} />
          )}
          {activeTab === 'practice' && <PracticeHubPage />}
          {activeTab === 'exam' && <ExamPage />}
          {activeTab === 'review' && <ReviewPage />}
          {activeTab === 'bank' && <BankManagerPage />}
          {activeTab === 'download' && <DownloadCenterPage />}
          {activeTab === 'admin' && <AdminStatsPage />}
          {activeTab === 'me' && (
            <MePage
              themes={themes}
              themeId={themeId}
              onSelectTheme={setThemeId}
              snowEnabled={snowEnabled}
              onToggleSnow={toggleSnow}
              xmasBadgeUnlocked={xmasBadge}
              onOpenXmasEgg={openEggFromBell}
            />
          )}
        </AppShell>
      )}

      <ChristmasEggModal
        open={xmasModalOpen}
        onClose={() => setXmasModalOpen(false)}
        onSelectTheme={(id) => {
          setThemeId(id);
          showToast(id === 'xmas-day' ? '🎄 已换上「圣诞松果红」' : '🕯️ 已换上「平安夜壁炉」', 'brand');
        }}
        onToggleSnow={toggleSnow}
        snowEnabled={snowEnabled}
        onUnlockBadge={() => setXmasBadge(true)}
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
