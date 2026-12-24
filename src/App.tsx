import React from 'react';
import { AppStateProvider, useAppState } from './hooks/useAppState';
import { useTheme } from './hooks/useTheme';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { PracticeHubPage } from './pages/PracticeHubPage';
import { QuizRunnerPage } from './pages/QuizRunnerPage';
import { ExamPage } from './pages/ExamPage';
import { ReviewPage } from './pages/ReviewPage';
import { BankManagerPage } from './pages/BankManagerPage';
import { DownloadCenterPage } from './pages/DownloadCenterPage';
import { MePage } from './pages/MePage';

const MainRouter: React.FC = () => {
  const { activeTab, session } = useAppState();
  const { themeId, setThemeId, currentTheme, themes, cycleTheme } = useTheme();

  if (session) {
    return (
      <>
        <QuizRunnerPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <AppShell currentTheme={currentTheme} onCycleTheme={cycleTheme}>
        {activeTab === 'home' && <HomePage />}
        {activeTab === 'practice' && <PracticeHubPage />}
        {activeTab === 'exam' && <ExamPage />}
        {activeTab === 'review' && <ReviewPage />}
        {activeTab === 'bank' && <BankManagerPage />}
        {activeTab === 'download' && <DownloadCenterPage />}
        {activeTab === 'me' && (
          <MePage themes={themes} themeId={themeId} onSelectTheme={setThemeId} />
        )}
      </AppShell>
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
