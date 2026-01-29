import { useApp } from '../contexts/AppContext';
import { getTodayString } from '../utils/storage';
import {
  BarChart3,
  Smile,
  BookOpen,
  CheckSquare,
  Wind,
  Droplets,
  TrendingUp,
  Calendar,
  Award,
  Heart
} from 'lucide-react';

function StatsPage() {
  const { moods, journals, habits, waterLog, breathingSessions } = useApp();
  const today = getTodayString();

  // Calculate mood stats
  const moodStats = {
    total: moods.length,
    averageLast7Days: moods.slice(0, 7).length > 0
      ? (moods.slice(0, 7).reduce((acc, m) => acc + m.mood, 0) / moods.slice(0, 7).length).toFixed(1)
      : '—',
    averageAll: moods.length > 0
      ? (moods.reduce((acc, m) => acc + m.mood, 0) / moods.length).toFixed(1)
      : '—',
  };

  // Calculate habit stats
  const habitStats = {
    total: habits.length,
    completedToday: habits.filter(h => h.completedDates.includes(today)).length,
    longestStreak: Math.max(...habits.map(h => h.streak), 0),
    totalCompletions: habits.reduce((acc, h) => acc + h.completedDates.length, 0),
  };

  // Calculate journal stats
  const journalStats = {
    total: journals.length,
    totalWords: journals.reduce((acc, j) => acc + j.content.length, 0),
  };

  // Calculate breathing stats
  const breathingStats = {
    totalSessions: breathingSessions.length,
    totalMinutes: Math.floor(breathingSessions.reduce((acc, s) => acc + s.duration, 0) / 60),
  };

  // Get mood distribution
  const moodDistribution = [0, 0, 0, 0, 0];
  moods.forEach(m => {
    if (m.mood >= 1 && m.mood <= 5) {
      moodDistribution[m.mood - 1]++;
    }
  });
  const maxMoodCount = Math.max(...moodDistribution, 1);

  // Get streak (consecutive days with any activity)
  const getActivityStreak = () => {
    let streak = 0;
    const checkDate = new Date();

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      const hasMood = moods.some(m => m.date === dateStr);
      const hasJournal = journals.some(j => j.date === dateStr);
      const hasHabit = habits.some(h => h.completedDates.includes(dateStr));
      const hasBreathing = breathingSessions.some(b => b.date === dateStr);

      if (hasMood || hasJournal || hasHabit || hasBreathing) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const activityStreak = getActivityStreak();

  // Get last 7 days mood data for chart
  const last7DaysMoods = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const mood = moods.find(m => m.date === dateStr);
      data.push({
        day: ['日', '月', '火', '水', '木', '金', '土'][date.getDay()],
        mood: mood?.mood || 0,
        emoji: mood?.emoji || '',
      });
    }
    return data;
  };

  const moodChartData = last7DaysMoods();

  const MOOD_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];
  const MOOD_EMOJIS = ['😢', '😔', '😐', '🙂', '😄'];

  return (
    <div className="fade-in">
      <header className="header">
        <h1>統計</h1>
        <p>あなたの成長を確認しましょう</p>
      </header>

      {/* Overall Stats */}
      <div className="card" style={{
        background: 'var(--gradient-primary)',
        marginBottom: '20px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}>
          <Award size={48} />
          <div>
            <div style={{ fontSize: '2rem', fontWeight: '700' }}>
              {activityStreak} 日
            </div>
            <div style={{ opacity: 0.9 }}>連続活動記録</div>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-2" style={{ marginBottom: '20px' }}>
        <div className="card stat-card">
          <Smile size={28} style={{ color: 'var(--primary-light)', marginBottom: '8px' }} />
          <div className="stat-value">{moodStats.total}</div>
          <div className="stat-label">気分記録数</div>
        </div>
        <div className="card stat-card">
          <BookOpen size={28} style={{ color: 'var(--secondary)', marginBottom: '8px' }} />
          <div className="stat-value">{journalStats.total}</div>
          <div className="stat-label">日記エントリー</div>
        </div>
        <div className="card stat-card">
          <CheckSquare size={28} style={{ color: 'var(--success)', marginBottom: '8px' }} />
          <div className="stat-value">{habitStats.totalCompletions}</div>
          <div className="stat-label">習慣達成回数</div>
        </div>
        <div className="card stat-card">
          <Wind size={28} style={{ color: 'var(--accent)', marginBottom: '8px' }} />
          <div className="stat-value">{breathingStats.totalMinutes}</div>
          <div className="stat-label">瞑想時間（分）</div>
        </div>
      </div>

      {/* Mood Chart */}
      <div className="section">
        <h2 className="section-title" style={{ marginBottom: '16px' }}>
          <TrendingUp size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          週間の気分推移
        </h2>
        <div className="card">
          <div style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            height: '150px',
            paddingBottom: '30px',
            position: 'relative',
          }}>
            {moodChartData.map((data, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                {data.mood > 0 ? (
                  <>
                    <span style={{ fontSize: '1.25rem', marginBottom: '4px' }}>
                      {data.emoji}
                    </span>
                    <div
                      style={{
                        width: '24px',
                        height: `${data.mood * 20}px`,
                        background: MOOD_COLORS[data.mood - 1],
                        borderRadius: '4px 4px 0 0',
                        transition: 'height 0.3s ease',
                      }}
                    />
                  </>
                ) : (
                  <div
                    style={{
                      width: '24px',
                      height: '8px',
                      background: 'var(--bg-card-hover)',
                      borderRadius: '4px',
                    }}
                  />
                )}
                <span style={{
                  position: 'absolute',
                  bottom: '0',
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                }}>
                  {data.day}
                </span>
              </div>
            ))}
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '16px',
            padding: '12px',
            background: 'var(--bg-card-hover)',
            borderRadius: '12px',
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>7日間平均</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{moodStats.averageLast7Days}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>全期間平均</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{moodStats.averageAll}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mood Distribution */}
      <div className="section">
        <h2 className="section-title" style={{ marginBottom: '16px' }}>
          <Heart size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          気分の分布
        </h2>
        <div className="card">
          {MOOD_EMOJIS.map((emoji, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: index < 4 ? '12px' : 0,
              }}
            >
              <span style={{ fontSize: '1.5rem', width: '32px' }}>{emoji}</span>
              <div style={{ flex: 1 }}>
                <div className="progress-container" style={{ height: '20px' }}>
                  <div
                    className="progress-bar"
                    style={{
                      width: `${(moodDistribution[index] / maxMoodCount) * 100}%`,
                      background: MOOD_COLORS[index],
                    }}
                  />
                </div>
              </div>
              <span style={{
                width: '40px',
                textAlign: 'right',
                fontWeight: '600',
                color: MOOD_COLORS[index],
              }}>
                {moodDistribution[index]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Habit Stats */}
      <div className="section">
        <h2 className="section-title" style={{ marginBottom: '16px' }}>
          <Calendar size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          習慣の統計
        </h2>
        <div className="card">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '16px',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: '700',
                background: 'var(--gradient-primary)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}>
                {habitStats.total}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                登録した習慣
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: 'var(--success)',
              }}>
                {habitStats.completedToday}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                今日の達成
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: 'var(--warning)',
              }}>
                {habitStats.longestStreak}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                最長連続日数
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: 'var(--accent)',
              }}>
                {habitStats.totalCompletions}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                累計達成回数
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Water */}
      <div className="section">
        <h2 className="section-title" style={{ marginBottom: '16px' }}>
          <Droplets size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          今日の水分補給
        </h2>
        <div className="card">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
          }}>
            <div style={{
              width: '80px',
              height: '100px',
              background: 'rgba(14, 165, 233, 0.1)',
              borderRadius: '0 0 24px 24px',
              border: '3px solid #0ea5e9',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: `${Math.min((waterLog.glasses / waterLog.goal) * 100, 100)}%`,
                background: 'linear-gradient(180deg, #38bdf8 0%, #0ea5e9 100%)',
                borderRadius: '0 0 20px 20px',
                transition: 'height 0.5s ease',
              }} />
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#0ea5e9' }}>
                {waterLog.glasses}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                / {waterLog.goal} 杯
              </div>
              <div style={{
                marginTop: '8px',
                fontSize: '0.875rem',
                color: waterLog.glasses >= waterLog.goal ? 'var(--success)' : 'var(--text-secondary)',
              }}>
                {waterLog.glasses >= waterLog.goal ? '目標達成！' : `あと ${waterLog.goal - waterLog.glasses} 杯`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Motivational Message */}
      <div className="card" style={{
        textAlign: 'center',
        marginTop: '20px',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
      }}>
        <p style={{ fontSize: '1rem', lineHeight: 1.6 }}>
          {activityStreak > 7
            ? '素晴らしい継続力です！このまま続けていきましょう！'
            : activityStreak > 0
              ? '良いスタートです！毎日少しずつ続けていきましょう！'
              : '今日から新しい習慣を始めてみませんか？'}
        </p>
      </div>
    </div>
  );
}

export default StatsPage;
