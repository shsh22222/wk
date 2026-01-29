import { useState } from 'react';
import { AppProvider } from './contexts/AppContext';
import { Page } from './utils/types';
import BottomNav from './components/BottomNav';
import HomePage from './pages/HomePage';
import MoodPage from './pages/MoodPage';
import BreathePage from './pages/BreathePage';
import JournalPage from './pages/JournalPage';
import HabitsPage from './pages/HabitsPage';
import StatsPage from './pages/StatsPage';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'mood':
        return <MoodPage />;
      case 'breathe':
        return <BreathePage />;
      case 'journal':
        return <JournalPage />;
      case 'habits':
        return <HabitsPage />;
      case 'stats':
        return <StatsPage />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <AppProvider>
      <div className="app-container fade-in">
        {renderPage()}
      </div>
      <BottomNav currentPage={currentPage} onNavigate={setCurrentPage} />
    </AppProvider>
  );
}

export default App;
