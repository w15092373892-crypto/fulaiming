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

const MainRouter: React.FC = () => {
  const { activeTab, session } = useAppState();
  const { preference, cycleTheme } = useTheme();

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
      <AppShell themePref={preference} onCycleTheme={cycleTheme}>
        {activeTab === 'home' && <HomePage />}
        {activeTab === 'practice' && <PracticeHubPage />}
        {activeTab === 'exam' && <ExamPage />}
        {activeTab === 'review' && <ReviewPage />}
        {activeTab === 'bank' && <BankManagerPage />}
        {activeTab === 'download' && <DownloadCenterPage />}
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
