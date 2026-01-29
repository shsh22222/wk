import { useState, useEffect, useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import { Play, Pause, RotateCcw, Wind, Timer, CheckCircle } from 'lucide-react';

type BreathingType = 'box' | '4-7-8' | 'calm';
type BreathingPhase = 'inhale' | 'hold1' | 'exhale' | 'hold2' | 'ready';

interface BreathingPattern {
  name: string;
  description: string;
  inhale: number;
  hold1: number;
  exhale: number;
  hold2: number;
  cycles: number;
}

const BREATHING_PATTERNS: Record<BreathingType, BreathingPattern> = {
  box: {
    name: 'ボックス呼吸',
    description: 'ストレス解消に効果的',
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4,
    cycles: 4,
  },
  '4-7-8': {
    name: '4-7-8呼吸法',
    description: '眠りを誘う呼吸法',
    inhale: 4,
    hold1: 7,
    exhale: 8,
    hold2: 0,
    cycles: 4,
  },
  calm: {
    name: 'リラックス呼吸',
    description: 'やさしい深呼吸',
    inhale: 4,
    hold1: 2,
    exhale: 6,
    hold2: 2,
    cycles: 6,
  },
};

const PHASE_LABELS: Record<BreathingPhase, string> = {
  inhale: '吸う',
  hold1: '止める',
  exhale: '吐く',
  hold2: '止める',
  ready: '準備',
};

function BreathePage() {
  const { addBreathingSession, breathingSessions } = useApp();
  const [selectedType, setSelectedType] = useState<BreathingType>('box');
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<BreathingPhase>('ready');
  const [timeLeft, setTimeLeft] = useState(0);
  const [currentCycle, setCurrentCycle] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [showComplete, setShowComplete] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const pattern = BREATHING_PATTERNS[selectedType];

  const getPhaseTime = (p: BreathingPhase): number => {
    switch (p) {
      case 'inhale': return pattern.inhale;
      case 'hold1': return pattern.hold1;
      case 'exhale': return pattern.exhale;
      case 'hold2': return pattern.hold2;
      default: return 3;
    }
  };

  const getNextPhase = (current: BreathingPhase): BreathingPhase => {
    switch (current) {
      case 'ready': return 'inhale';
      case 'inhale': return pattern.hold1 > 0 ? 'hold1' : 'exhale';
      case 'hold1': return 'exhale';
      case 'exhale': return pattern.hold2 > 0 ? 'hold2' : 'inhale';
      case 'hold2': return 'inhale';
      default: return 'inhale';
    }
  };

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Move to next phase
          const nextPhase = getNextPhase(phase);

          if (nextPhase === 'inhale' && phase !== 'ready') {
            // Completed a cycle
            setCurrentCycle(c => {
              const newCycle = c + 1;
              if (newCycle >= pattern.cycles) {
                // Session complete
                const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
                addBreathingSession(duration, selectedType);
                setIsRunning(false);
                setShowComplete(true);
                setTimeout(() => setShowComplete(false), 3000);
                return 0;
              }
              return newCycle;
            });
          }

          setPhase(nextPhase);
          setTotalSeconds(s => s + 1);
          return getPhaseTime(nextPhase);
        }
        setTotalSeconds(s => s + 1);
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, phase, pattern, selectedType, addBreathingSession]);

  const startExercise = () => {
    setIsRunning(true);
    setPhase('ready');
    setTimeLeft(3);
    setCurrentCycle(0);
    setTotalSeconds(0);
    startTimeRef.current = Date.now();
  };

  const pauseExercise = () => {
    setIsRunning(false);
  };

  const resetExercise = () => {
    setIsRunning(false);
    setPhase('ready');
    setTimeLeft(0);
    setCurrentCycle(0);
    setTotalSeconds(0);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get total breathing minutes
  const totalMinutes = Math.floor(
    breathingSessions.reduce((acc, s) => acc + s.duration, 0) / 60
  );

  // Get circle scale based on phase
  const getCircleStyle = () => {
    if (!isRunning) return {};

    switch (phase) {
      case 'inhale':
        return {
          transform: 'scale(1.3)',
          transition: `transform ${pattern.inhale}s ease-in-out`,
        };
      case 'exhale':
        return {
          transform: 'scale(0.8)',
          transition: `transform ${pattern.exhale}s ease-in-out`,
        };
      case 'hold1':
      case 'hold2':
        return {
          transform: phase === 'hold1' ? 'scale(1.3)' : 'scale(0.8)',
          transition: 'none',
        };
      default:
        return { transform: 'scale(1)' };
    }
  };

  return (
    <div className="fade-in">
      <header className="header">
        <h1>呼吸エクササイズ</h1>
        <p>心を落ち着けましょう</p>
      </header>

      {/* Breathing Type Selector */}
      {!isRunning && !showComplete && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '12px' }}>呼吸法を選択</h3>
          <div className="grid grid-3">
            {(Object.keys(BREATHING_PATTERNS) as BreathingType[]).map(type => (
              <button
                key={type}
                className={`card ${selectedType === type ? 'selected' : ''}`}
                onClick={() => setSelectedType(type)}
                style={{
                  textAlign: 'center',
                  padding: '12px 8px',
                  marginBottom: 0,
                  background: selectedType === type ? 'var(--primary)' : 'var(--bg-card-hover)',
                  cursor: 'pointer',
                  border: 'none',
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: '600' }}>
                  {BREATHING_PATTERNS[type].name}
                </div>
              </button>
            ))}
          </div>
          <p style={{
            textAlign: 'center',
            color: 'var(--text-secondary)',
            marginTop: '12px',
            fontSize: '0.875rem',
          }}>
            {pattern.description}
          </p>
        </div>
      )}

      {/* Breathing Circle */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '40px 0',
      }}>
        {showComplete ? (
          <div style={{ textAlign: 'center' }}>
            <CheckCircle size={80} style={{ color: 'var(--success)', marginBottom: '16px' }} />
            <h2 style={{ marginBottom: '8px' }}>お疲れさまでした！</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              {formatTime(totalSeconds)} の呼吸エクササイズを完了しました
            </p>
          </div>
        ) : (
          <>
            <div
              className="breath-circle"
              style={{
                ...getCircleStyle(),
                width: '200px',
                height: '200px',
                borderRadius: '50%',
                background: isRunning
                  ? (phase === 'inhale' || phase === 'hold1')
                    ? 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)'
                    : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
                  : 'linear-gradient(135deg, #475569 0%, #334155 100%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isRunning ? '0 0 60px rgba(20, 184, 166, 0.4)' : 'none',
              }}
            >
              <span style={{ fontSize: '3rem', fontWeight: '700' }}>
                {isRunning ? timeLeft : '—'}
              </span>
              <span style={{ fontSize: '1rem', opacity: 0.9 }}>
                {isRunning ? PHASE_LABELS[phase] : '開始'}
              </span>
            </div>

            {isRunning && (
              <div style={{
                marginTop: '24px',
                textAlign: 'center',
                color: 'var(--text-secondary)',
              }}>
                <p>サイクル {currentCycle + 1} / {pattern.cycles}</p>
                <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>
                  <Timer size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  {formatTime(totalSeconds)}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Controls */}
      {!showComplete && (
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          {!isRunning ? (
            <button className="btn btn-primary" onClick={startExercise}>
              <Play size={20} />
              開始
            </button>
          ) : (
            <>
              <button
                className="btn btn-secondary"
                onClick={pauseExercise}
                style={{ flex: 1 }}
              >
                <Pause size={20} />
                一時停止
              </button>
              <button
                className="btn btn-ghost"
                onClick={resetExercise}
                style={{ flex: 0 }}
              >
                <RotateCcw size={20} />
              </button>
            </>
          )}
        </div>
      )}

      {/* Pattern Info */}
      {!isRunning && !showComplete && (
        <div className="card">
          <h3 style={{ marginBottom: '12px' }}>
            <Wind size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            {pattern.name}
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '8px',
            textAlign: 'center',
          }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--accent)' }}>
                {pattern.inhale}秒
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>吸う</div>
            </div>
            {pattern.hold1 > 0 && (
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--primary-light)' }}>
                  {pattern.hold1}秒
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>止める</div>
              </div>
            )}
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--secondary)' }}>
                {pattern.exhale}秒
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>吐く</div>
            </div>
            {pattern.hold2 > 0 && (
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--primary-light)' }}>
                  {pattern.hold2}秒
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>止める</div>
              </div>
            )}
          </div>
          <p style={{
            textAlign: 'center',
            marginTop: '16px',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
          }}>
            × {pattern.cycles} サイクル
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-2" style={{ marginTop: '20px' }}>
        <div className="card stat-card">
          <div className="stat-value">{totalMinutes}</div>
          <div className="stat-label">累計（分）</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{breathingSessions.length}</div>
          <div className="stat-label">セッション数</div>
        </div>
      </div>
    </div>
  );
}

export default BreathePage;
