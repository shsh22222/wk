import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { formatDate } from '../utils/storage';
import { Smile, TrendingUp, Calendar } from 'lucide-react';

const MOODS = [
  { value: 1, emoji: '😢', label: 'とても悪い', color: '#ef4444' },
  { value: 2, emoji: '😔', label: '悪い', color: '#f97316' },
  { value: 3, emoji: '😐', label: '普通', color: '#eab308' },
  { value: 4, emoji: '🙂', label: '良い', color: '#22c55e' },
  { value: 5, emoji: '😄', label: 'とても良い', color: '#10b981' },
];

function MoodPage() {
  const { moods, addMood, getTodayMood } = useApp();
  const [selectedMood, setSelectedMood] = useState<number | null>(getTodayMood()?.mood || null);
  const [note, setNote] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSaveMood = () => {
    if (selectedMood === null) return;

    const moodData = MOODS.find(m => m.value === selectedMood);
    if (moodData) {
      addMood(selectedMood, moodData.emoji, note || undefined);
      setShowSuccess(true);
      setNote('');
      setTimeout(() => setShowSuccess(false), 2000);
    }
  };

  // Calculate average mood for last 7 days
  const getAverageMood = () => {
    const last7Days = moods.slice(0, 7);
    if (last7Days.length === 0) return null;
    const sum = last7Days.reduce((acc, m) => acc + m.mood, 0);
    return (sum / last7Days.length).toFixed(1);
  };

  const averageMood = getAverageMood();

  // Get mood trend
  const getMoodTrend = () => {
    if (moods.length < 2) return 'neutral';
    const recent = moods.slice(0, 3).reduce((acc, m) => acc + m.mood, 0) / Math.min(moods.length, 3);
    const older = moods.slice(3, 6).reduce((acc, m) => acc + m.mood, 0) / Math.min(moods.length - 3, 3);
    if (moods.length < 4) return 'neutral';
    if (recent > older + 0.3) return 'up';
    if (recent < older - 0.3) return 'down';
    return 'neutral';
  };

  return (
    <div className="fade-in">
      <header className="header">
        <h1>気分を記録</h1>
        <p>今の気持ちを残しましょう</p>
      </header>

      {/* Mood Selector */}
      <div className="card">
        <h3 style={{ marginBottom: '16px', textAlign: 'center' }}>今の気分は？</h3>
        <div className="mood-grid">
          {MOODS.map(mood => (
            <button
              key={mood.value}
              className={`mood-btn ${selectedMood === mood.value ? 'selected' : ''}`}
              onClick={() => setSelectedMood(mood.value)}
              style={{
                borderColor: selectedMood === mood.value ? mood.color : 'transparent',
                boxShadow: selectedMood === mood.value ? `0 0 20px ${mood.color}40` : 'none',
              }}
            >
              {mood.emoji}
            </button>
          ))}
        </div>
        {selectedMood && (
          <p style={{
            textAlign: 'center',
            marginTop: '12px',
            color: MOODS.find(m => m.value === selectedMood)?.color
          }}>
            {MOODS.find(m => m.value === selectedMood)?.label}
          </p>
        )}
      </div>

      {/* Note Input */}
      <div className="card">
        <h3 style={{ marginBottom: '12px' }}>メモを追加（任意）</h3>
        <textarea
          className="input textarea"
          placeholder="今日あったことや、気持ちの理由など..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {/* Save Button */}
      <button
        className="btn btn-primary"
        onClick={handleSaveMood}
        disabled={selectedMood === null}
        style={{
          opacity: selectedMood === null ? 0.5 : 1,
          marginBottom: '20px',
        }}
      >
        <Smile size={20} />
        {showSuccess ? '保存しました！' : '気分を保存'}
      </button>

      {/* Stats */}
      <div className="grid grid-2">
        <div className="card stat-card">
          <div className="stat-value">{averageMood || '—'}</div>
          <div className="stat-label">7日間の平均</div>
        </div>
        <div className="card stat-card">
          <TrendingUp
            size={32}
            style={{
              color: getMoodTrend() === 'up' ? '#22c55e' :
                getMoodTrend() === 'down' ? '#ef4444' : 'var(--text-secondary)',
              transform: getMoodTrend() === 'down' ? 'rotate(180deg)' : 'none',
            }}
          />
          <div className="stat-label">
            {getMoodTrend() === 'up' ? '上昇傾向' :
              getMoodTrend() === 'down' ? '下降傾向' : '安定'}
          </div>
        </div>
      </div>

      {/* History */}
      <div className="section" style={{ marginTop: '24px' }}>
        <div className="section-header">
          <h2 className="section-title">
            <Calendar size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            履歴
          </h2>
        </div>

        {moods.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            まだ記録がありません
          </div>
        ) : (
          moods.slice(0, 10).map(entry => (
            <div
              key={entry.id}
              className="card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px',
              }}
            >
              <span style={{ fontSize: '2rem' }}>{entry.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '500' }}>
                  {formatDate(entry.date)}
                </div>
                {entry.note && (
                  <div style={{
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)',
                    marginTop: '4px',
                  }}>
                    {entry.note}
                  </div>
                )}
              </div>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${MOODS[entry.mood - 1]?.color || '#888'}40, ${MOODS[entry.mood - 1]?.color || '#888'}20)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.875rem',
                fontWeight: '600',
                color: MOODS[entry.mood - 1]?.color,
              }}>
                {entry.mood}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MoodPage;
