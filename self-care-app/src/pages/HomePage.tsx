import { useApp } from '../contexts/AppContext';
import { Page } from '../utils/types';
import { formatDate, getTodayString } from '../utils/storage';
import { Droplets, Moon, Sparkles, TrendingUp, Heart, Sun } from 'lucide-react';

const AFFIRMATIONS = [
  '今日も一日、自分を大切にしよう',
  'あなたは十分に頑張っている',
  '小さな一歩も、大きな変化への道',
  '自分のペースで進めば大丈夫',
  '今この瞬間を大切にしよう',
  'あなたの存在そのものが価値がある',
  '困難は成長のチャンス',
  '心を込めて深呼吸しよう',
  '今日できることに集中しよう',
  '自分を許し、前に進もう',
];

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

function HomePage({ onNavigate }: HomePageProps) {
  const { getTodayMood, waterLog, habits, moods } = useApp();
  const todayMood = getTodayMood();
  const today = getTodayString();

  // Get random affirmation based on date
  const affirmationIndex = new Date().getDate() % AFFIRMATIONS.length;
  const dailyAffirmation = AFFIRMATIONS[affirmationIndex];

  // Calculate today's completed habits
  const completedHabitsToday = habits.filter(h =>
    h.completedDates.includes(today)
  ).length;

  // Get current streak (days with mood entries)
  const getStreak = () => {
    let streak = 0;
    const sortedMoods = [...moods].sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    const checkDate = new Date();
    for (const mood of sortedMoods) {
      const moodDate = mood.date;
      const expectedDate = checkDate.toISOString().split('T')[0];

      if (moodDate === expectedDate) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (moodDate < expectedDate) {
        break;
      }
    }
    return streak;
  };

  const currentStreak = getStreak();

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'おはようございます';
    if (hour < 18) return 'こんにちは';
    return 'こんばんは';
  };

  return (
    <div className="fade-in">
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
          <Sun size={24} style={{ color: '#f59e0b' }} />
          <h1>セルフケア</h1>
        </div>
        <p>{getGreeting()} - {formatDate(today)}</p>
      </header>

      {/* Daily Affirmation */}
      <div className="affirmation-card">
        <Sparkles size={24} style={{ marginBottom: '12px', opacity: 0.9 }} />
        <p className="affirmation-text">{dailyAffirmation}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-4" style={{ marginBottom: '20px' }}>
        <div className="card stat-card">
          <div className="stat-value">{todayMood?.emoji || '—'}</div>
          <div className="stat-label">今日の気分</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{waterLog.glasses}</div>
          <div className="stat-label">水分 / {waterLog.goal}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{completedHabitsToday}</div>
          <div className="stat-label">習慣達成</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{currentStreak}</div>
          <div className="stat-label">連続日数</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section">
        <h2 className="section-title" style={{ marginBottom: '16px' }}>クイックアクション</h2>

        <div
          className="card"
          onClick={() => onNavigate('mood')}
          style={{ cursor: 'pointer' }}
        >
          <div className="card-header">
            <div className="card-icon" style={{ background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)' }}>
              <Heart size={24} color="white" />
            </div>
            <div>
              <div className="card-title">気分を記録</div>
              <div className="card-subtitle">今の気持ちを残そう</div>
            </div>
          </div>
        </div>

        <div
          className="card"
          onClick={() => onNavigate('breathe')}
          style={{ cursor: 'pointer' }}
        >
          <div className="card-header">
            <div className="card-icon" style={{ background: 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)' }}>
              <Moon size={24} color="white" />
            </div>
            <div>
              <div className="card-title">呼吸エクササイズ</div>
              <div className="card-subtitle">リラックスしよう</div>
            </div>
          </div>
        </div>

        <div className="grid grid-2">
          <div
            className="card"
            onClick={() => onNavigate('habits')}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ textAlign: 'center' }}>
              <TrendingUp size={32} style={{ color: 'var(--primary-light)', marginBottom: '8px' }} />
              <div className="card-title" style={{ fontSize: '0.9rem' }}>習慣トラッカー</div>
            </div>
          </div>
          <div
            className="card"
            onClick={() => onNavigate('journal')}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ textAlign: 'center' }}>
              <Sparkles size={32} style={{ color: 'var(--secondary)', marginBottom: '8px' }} />
              <div className="card-title" style={{ fontSize: '0.9rem' }}>日記を書く</div>
            </div>
          </div>
        </div>
      </div>

      {/* Water Tracker Quick View */}
      <div className="section">
        <div className="section-header">
          <h2 className="section-title">水分補給</h2>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {waterLog.glasses} / {waterLog.goal} 杯
          </span>
        </div>
        <WaterQuickTracker />
      </div>
    </div>
  );
}

function WaterQuickTracker() {
  const { waterLog, addWater, removeWater } = useApp();
  const progress = (waterLog.glasses / waterLog.goal) * 100;

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ flex: 1 }}>
          <div className="progress-container" style={{ marginBottom: '12px' }}>
            <div
              className="progress-bar"
              style={{
                width: `${Math.min(progress, 100)}%`,
                background: progress >= 100
                  ? 'linear-gradient(90deg, #22c55e, #14b8a6)'
                  : 'linear-gradient(90deg, #0ea5e9, #38bdf8)',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn btn-secondary btn-small"
              onClick={removeWater}
              style={{ flex: 1 }}
            >
              -1
            </button>
            <button
              className="btn btn-primary btn-small"
              onClick={() => addWater(1)}
              style={{ flex: 1 }}
            >
              <Droplets size={16} />
              +1
            </button>
          </div>
        </div>
        <div style={{
          width: '60px',
          height: '80px',
          background: 'rgba(14, 165, 233, 0.1)',
          borderRadius: '0 0 20px 20px',
          border: '2px solid #0ea5e9',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: `${Math.min(progress, 100)}%`,
            background: 'linear-gradient(180deg, #38bdf8 0%, #0ea5e9 100%)',
            borderRadius: '0 0 18px 18px',
            transition: 'height 0.3s ease',
          }} />
        </div>
      </div>
    </div>
  );
}

export default HomePage;
