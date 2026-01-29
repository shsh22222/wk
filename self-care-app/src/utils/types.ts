// Types for Self-Care App

export interface MoodEntry {
  id: string;
  date: string;
  mood: number; // 1-5
  emoji: string;
  note?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood?: number;
  tags?: string[];
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  streak: number;
  completedDates: string[];
  createdAt: string;
}

export interface WaterLog {
  date: string;
  glasses: number;
  goal: number;
}

export interface SleepLog {
  id: string;
  date: string;
  bedTime: string;
  wakeTime: string;
  quality: number; // 1-5
  duration: number; // in hours
}

export interface BreathingSession {
  id: string;
  date: string;
  duration: number; // in seconds
  type: 'box' | '4-7-8' | 'calm';
}

export interface Affirmation {
  id: string;
  text: string;
  category: string;
}

export interface UserStats {
  totalMoodEntries: number;
  totalJournalEntries: number;
  currentStreak: number;
  longestStreak: number;
  totalBreathingMinutes: number;
  averageMood: number;
}

export type Page = 'home' | 'mood' | 'breathe' | 'journal' | 'habits' | 'stats';

export interface AppState {
  moods: MoodEntry[];
  journals: JournalEntry[];
  habits: Habit[];
  waterLogs: WaterLog[];
  sleepLogs: SleepLog[];
  breathingSessions: BreathingSession[];
}
