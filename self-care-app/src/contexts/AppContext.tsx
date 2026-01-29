import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { MoodEntry, JournalEntry, Habit, WaterLog, SleepLog, BreathingSession } from '../utils/types';
import { saveToStorage, loadFromStorage, STORAGE_KEYS, getTodayString, generateId } from '../utils/storage';

interface AppContextType {
  // Mood
  moods: MoodEntry[];
  addMood: (mood: number, emoji: string, note?: string) => void;
  getTodayMood: () => MoodEntry | undefined;

  // Journal
  journals: JournalEntry[];
  addJournal: (title: string, content: string, mood?: number, tags?: string[]) => void;
  deleteJournal: (id: string) => void;

  // Habits
  habits: Habit[];
  addHabit: (name: string, icon: string) => void;
  toggleHabit: (id: string) => void;
  deleteHabit: (id: string) => void;

  // Water
  waterLog: WaterLog;
  addWater: (glasses?: number) => void;
  removeWater: () => void;

  // Sleep
  sleepLogs: SleepLog[];
  addSleep: (bedTime: string, wakeTime: string, quality: number) => void;

  // Breathing
  breathingSessions: BreathingSession[];
  addBreathingSession: (duration: number, type: 'box' | '4-7-8' | 'calm') => void;
}

const AppContext = createContext<AppContextType | null>(null);

const DEFAULT_HABITS: Habit[] = [
  { id: '1', name: '朝の瞑想', icon: '🧘', streak: 0, completedDates: [], createdAt: getTodayString() },
  { id: '2', name: '運動', icon: '🏃', streak: 0, completedDates: [], createdAt: getTodayString() },
  { id: '3', name: '読書', icon: '📚', streak: 0, completedDates: [], createdAt: getTodayString() },
  { id: '4', name: '感謝日記', icon: '🙏', streak: 0, completedDates: [], createdAt: getTodayString() },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [moods, setMoods] = useState<MoodEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.MOODS, [])
  );
  const [journals, setJournals] = useState<JournalEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.JOURNALS, [])
  );
  const [habits, setHabits] = useState<Habit[]>(() =>
    loadFromStorage(STORAGE_KEYS.HABITS, DEFAULT_HABITS)
  );
  const [waterLog, setWaterLog] = useState<WaterLog>(() => {
    const stored = loadFromStorage<WaterLog | null>(STORAGE_KEYS.WATER, null);
    const today = getTodayString();
    if (stored && stored.date === today) {
      return stored;
    }
    return { date: today, glasses: 0, goal: 8 };
  });
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>(() =>
    loadFromStorage(STORAGE_KEYS.SLEEP, [])
  );
  const [breathingSessions, setBreathingSessions] = useState<BreathingSession[]>(() =>
    loadFromStorage(STORAGE_KEYS.BREATHING, [])
  );

  // Save to storage when data changes
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.MOODS, moods);
  }, [moods]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.JOURNALS, journals);
  }, [journals]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.HABITS, habits);
  }, [habits]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.WATER, waterLog);
  }, [waterLog]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SLEEP, sleepLogs);
  }, [sleepLogs]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.BREATHING, breathingSessions);
  }, [breathingSessions]);

  // Mood functions
  const addMood = (mood: number, emoji: string, note?: string) => {
    const today = getTodayString();
    const existingIndex = moods.findIndex(m => m.date === today);

    const newEntry: MoodEntry = {
      id: generateId(),
      date: today,
      mood,
      emoji,
      note,
    };

    if (existingIndex >= 0) {
      const updated = [...moods];
      updated[existingIndex] = newEntry;
      setMoods(updated);
    } else {
      setMoods([newEntry, ...moods]);
    }
  };

  const getTodayMood = () => {
    const today = getTodayString();
    return moods.find(m => m.date === today);
  };

  // Journal functions
  const addJournal = (title: string, content: string, mood?: number, tags?: string[]) => {
    const newEntry: JournalEntry = {
      id: generateId(),
      date: getTodayString(),
      title,
      content,
      mood,
      tags,
    };
    setJournals([newEntry, ...journals]);
  };

  const deleteJournal = (id: string) => {
    setJournals(journals.filter(j => j.id !== id));
  };

  // Habit functions
  const addHabit = (name: string, icon: string) => {
    const newHabit: Habit = {
      id: generateId(),
      name,
      icon,
      streak: 0,
      completedDates: [],
      createdAt: getTodayString(),
    };
    setHabits([...habits, newHabit]);
  };

  const toggleHabit = (id: string) => {
    const today = getTodayString();
    setHabits(habits.map(habit => {
      if (habit.id !== id) return habit;

      const isCompletedToday = habit.completedDates.includes(today);
      let newCompletedDates: string[];
      let newStreak: number;

      if (isCompletedToday) {
        newCompletedDates = habit.completedDates.filter(d => d !== today);
        newStreak = Math.max(0, habit.streak - 1);
      } else {
        newCompletedDates = [...habit.completedDates, today];
        // Check if yesterday was completed for streak
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        const wasYesterdayCompleted = habit.completedDates.includes(yesterdayStr);
        newStreak = wasYesterdayCompleted ? habit.streak + 1 : 1;
      }

      return {
        ...habit,
        completedDates: newCompletedDates,
        streak: newStreak,
      };
    }));
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id));
  };

  // Water functions
  const addWater = (glasses: number = 1) => {
    setWaterLog(prev => ({
      ...prev,
      glasses: Math.min(prev.glasses + glasses, 20),
    }));
  };

  const removeWater = () => {
    setWaterLog(prev => ({
      ...prev,
      glasses: Math.max(0, prev.glasses - 1),
    }));
  };

  // Sleep functions
  const addSleep = (bedTime: string, wakeTime: string, quality: number) => {
    // Calculate duration
    const bed = new Date(`2000-01-01 ${bedTime}`);
    let wake = new Date(`2000-01-01 ${wakeTime}`);
    if (wake < bed) {
      wake = new Date(`2000-01-02 ${wakeTime}`);
    }
    const duration = (wake.getTime() - bed.getTime()) / (1000 * 60 * 60);

    const newLog: SleepLog = {
      id: generateId(),
      date: getTodayString(),
      bedTime,
      wakeTime,
      quality,
      duration,
    };
    setSleepLogs([newLog, ...sleepLogs]);
  };

  // Breathing functions
  const addBreathingSession = (duration: number, type: 'box' | '4-7-8' | 'calm') => {
    const newSession: BreathingSession = {
      id: generateId(),
      date: getTodayString(),
      duration,
      type,
    };
    setBreathingSessions([newSession, ...breathingSessions]);
  };

  return (
    <AppContext.Provider value={{
      moods,
      addMood,
      getTodayMood,
      journals,
      addJournal,
      deleteJournal,
      habits,
      addHabit,
      toggleHabit,
      deleteHabit,
      waterLog,
      addWater,
      removeWater,
      sleepLogs,
      addSleep,
      breathingSessions,
      addBreathingSession,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
