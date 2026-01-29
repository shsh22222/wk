import { Page } from '../utils/types';
import { Home, Smile, Wind, BookOpen, CheckSquare, BarChart3 } from 'lucide-react';

interface BottomNavProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const navItems: { page: Page; label: string; icon: typeof Home }[] = [
  { page: 'home', label: 'ホーム', icon: Home },
  { page: 'mood', label: '気分', icon: Smile },
  { page: 'breathe', label: '瞑想', icon: Wind },
  { page: 'journal', label: '日記', icon: BookOpen },
  { page: 'habits', label: '習慣', icon: CheckSquare },
  { page: 'stats', label: '統計', icon: BarChart3 },
];

function BottomNav({ currentPage, onNavigate }: BottomNavProps) {
  return (
    <nav className="bottom-nav">
      {navItems.map(({ page, label, icon: Icon }) => (
        <button
          key={page}
          className={`nav-item ${currentPage === page ? 'active' : ''}`}
          onClick={() => onNavigate(page)}
        >
          <Icon size={24} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

export default BottomNav;
