import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { getTodayString } from '../utils/storage';
import { Check, Plus, Trash2, X, Flame, Target, Trophy } from 'lucide-react';

const HABIT_ICONS = ['🧘', '🏃', '📚', '🙏', '💪', '🥗', '💧', '😴', '🎨', '🎵', '✍️', '🌱'];

function HabitsPage() {
  const { habits, addHabit, toggleHabit, deleteHabit } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🧘');
  const today = getTodayString();

  const handleAddHabit = () => {
    if (!newHabitName.trim()) return;

    addHabit(newHabitName.trim(), selectedIcon);
    setNewHabitName('');
    setSelectedIcon('🧘');
    setIsAdding(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`「${name}」を削除しますか？`)) {
      deleteHabit(id);
    }
  };

  // Calculate stats
  const completedToday = habits.filter(h => h.completedDates.includes(today)).length;
  const totalHabits = habits.length;
  const completionRate = totalHabits > 0
    ? Math.round((completedToday / totalHabits) * 100)
    : 0;
  const longestStreak = Math.max(...habits.map(h => h.streak), 0);

  return (
    <div className="fade-in">
      <header className="header">
        <h1>習慣トラッカー</h1>
        <p>小さな積み重ねが大きな変化に</p>
      </header>

      {/* Progress Overview */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
        }}>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              今日の進捗
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>
              {completedToday} / {totalHabits}
            </div>
          </div>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: `conic-gradient(var(--primary) ${completionRate * 3.6}deg, var(--bg-card-hover) 0deg)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'var(--bg-card)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '600',
            }}>
              {completionRate}%
            </div>
          </div>
        </div>

        <div className="progress-container">
          <div
            className="progress-bar"
            style={{
              width: `${completionRate}%`,
              background: completionRate === 100
                ? 'linear-gradient(90deg, #22c55e, #14b8a6)'
                : 'var(--gradient-primary)',
            }}
          />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-3" style={{ marginBottom: '20px' }}>
        <div className="card stat-card">
          <Target size={24} style={{ color: 'var(--primary-light)', marginBottom: '4px' }} />
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>{totalHabits}</div>
          <div className="stat-label">習慣</div>
        </div>
        <div className="card stat-card">
          <Flame size={24} style={{ color: 'var(--warning)', marginBottom: '4px' }} />
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>{longestStreak}</div>
          <div className="stat-label">最長連続</div>
        </div>
        <div className="card stat-card">
          <Trophy size={24} style={{ color: 'var(--success)', marginBottom: '4px' }} />
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>{completedToday}</div>
          <div className="stat-label">今日達成</div>
        </div>
      </div>

      {/* Add New Habit */}
      {!isAdding ? (
        <button
          className="btn btn-secondary"
          onClick={() => setIsAdding(true)}
          style={{ marginBottom: '20px' }}
        >
          <Plus size={20} />
          新しい習慣を追加
        </button>
      ) : (
        <div className="card" style={{ marginBottom: '20px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}>
            <h3>新しい習慣</h3>
            <button
              className="btn btn-ghost btn-small"
              onClick={() => {
                setIsAdding(false);
                setNewHabitName('');
              }}
            >
              <X size={20} />
            </button>
          </div>

          <input
            type="text"
            className="input"
            placeholder="習慣の名前"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            autoFocus
          />

          <div style={{ marginTop: '12px', marginBottom: '16px' }}>
            <p style={{
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              marginBottom: '8px',
            }}>
              アイコンを選択
            </p>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
            }}>
              {HABIT_ICONS.map(icon => (
                <button
                  key={icon}
                  onClick={() => setSelectedIcon(icon)}
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    border: 'none',
                    background: selectedIcon === icon ? 'var(--primary)' : 'var(--bg-card-hover)',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleAddHabit}
            disabled={!newHabitName.trim()}
            style={{ opacity: newHabitName.trim() ? 1 : 0.5 }}
          >
            追加
          </button>
        </div>
      )}

      {/* Habit List */}
      <div className="section">
        <h2 className="section-title" style={{ marginBottom: '16px' }}>今日の習慣</h2>

        {habits.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Target size={48} style={{ marginBottom: '12px', opacity: 0.5 }} />
            <p>まだ習慣がありません</p>
            <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>
              新しい習慣を追加してみましょう
            </p>
          </div>
        ) : (
          habits.map(habit => {
            const isCompletedToday = habit.completedDates.includes(today);

            return (
              <div key={habit.id} className="habit-item">
                <button
                  className={`habit-checkbox ${isCompletedToday ? 'checked' : ''}`}
                  onClick={() => toggleHabit(habit.id)}
                >
                  {isCompletedToday && <Check size={18} color="white" />}
                </button>
                <div className="habit-info">
                  <div className="habit-name" style={{
                    textDecoration: isCompletedToday ? 'line-through' : 'none',
                    opacity: isCompletedToday ? 0.7 : 1,
                  }}>
                    <span style={{ marginRight: '8px' }}>{habit.icon}</span>
                    {habit.name}
                  </div>
                  {habit.streak > 0 && (
                    <div className="habit-streak">
                      <Flame size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                      {habit.streak} 日連続
                    </div>
                  )}
                </div>
                <button
                  className="btn btn-ghost btn-small"
                  onClick={() => handleDelete(habit.id, habit.name)}
                  style={{ padding: '8px', color: 'var(--text-muted)' }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Weekly Overview */}
      {habits.length > 0 && (
        <div className="section" style={{ marginTop: '24px' }}>
          <h2 className="section-title" style={{ marginBottom: '16px' }}>週間カレンダー</h2>
          <div className="card">
            <WeeklyCalendar habits={habits} />
          </div>
        </div>
      )}
    </div>
  );
}

function WeeklyCalendar({ habits }: { habits: typeof import('../utils/types').Habit[] extends (infer T)[] ? T[] : never }) {
  const today = new Date();
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    days.push(date);
  }

  const dayLabels = ['日', '月', '火', '水', '木', '金', '土'];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: '4px',
    }}>
      {days.map((date, index) => {
        const dateStr = date.toISOString().split('T')[0];
        const completedCount = habits.filter(h =>
          h.completedDates.includes(dateStr)
        ).length;
        const isToday = dateStr === getTodayString();
        const completionRate = habits.length > 0
          ? completedCount / habits.length
          : 0;

        return (
          <div
            key={index}
            style={{
              textAlign: 'center',
              padding: '8px 4px',
              borderRadius: '12px',
              background: isToday ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
            }}
          >
            <div style={{
              fontSize: '0.7rem',
              color: 'var(--text-secondary)',
              marginBottom: '4px',
            }}>
              {dayLabels[date.getDay()]}
            </div>
            <div style={{
              fontSize: '0.875rem',
              fontWeight: isToday ? '600' : '400',
              marginBottom: '8px',
            }}>
              {date.getDate()}
            </div>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              margin: '0 auto',
              background: completionRate === 0
                ? 'var(--bg-card-hover)'
                : completionRate === 1
                  ? 'var(--success)'
                  : `rgba(99, 102, 241, ${0.3 + completionRate * 0.7})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.65rem',
              fontWeight: '600',
            }}>
              {completedCount > 0 && completedCount}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default HabitsPage;
