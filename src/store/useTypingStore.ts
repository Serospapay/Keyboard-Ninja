import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Language } from '@/lib/keyboardLayout';
import { fetchText } from '@/lib/textService';

const STORAGE_KEY = 'keyboard-ninja-preferences';
const TEXT_FALLBACKS: Record<Language, string> = {
  en: 'The quick brown fox jumps over the lazy dog.',
  uk: "З'їж ще цих м'яких французьких булок, та випий чаю.",
};

export type TestDurationSec = 15 | 30 | 60 | 120 | null;
export type TextLength = 'short' | 'medium' | 'long';
export type Theme = 'light' | 'dark';

interface HistoryPoint {
  name: string;
  value: number;
}

interface TypingState {
  text: string;
  userInput: string;
  startTime: number | null;
  endTime: number | null;
  wpm: number;
  accuracy: number;
  errors: number;
  isFinished: boolean;
  history: HistoryPoint[];
  language: Language;
  isLoading: boolean;
  keyStats: Record<string, { total: number; errors: number }>;

  mode: 'practice' | 'race';
  gameState: 'idle' | 'racing' | 'won' | 'lost';
  ghostWpm: number;
  ghostProgress: number;
  soundEnabled: boolean;
  soundVolume: number; // 0-100
  strictMode: boolean;
  testDurationSec: TestDurationSec;
  textLength: TextLength;
  theme: Theme;
  isPaused: boolean;
  pausedAt: number | null;
  totalPausedMs: number;

  setText: (text: string) => void;
  setUserInput: (input: string) => void;
  startTest: () => Promise<void>;
  setLanguage: (lang: Language) => Promise<void>;
  fetchNewText: () => Promise<void>;
  setMode: (mode: 'practice' | 'race') => void;
  setGhostWpm: (wpm: number) => void;
  setGhostProgress: (progress: number) => void;
  setGameState: (state: 'idle' | 'racing' | 'won' | 'lost') => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (v: number) => void;
  setStrictMode: (v: boolean) => void;
  setTestDurationSec: (v: TestDurationSec) => void;
  setTextLength: (v: TextLength) => void;
  setTheme: (v: Theme) => void;
  togglePause: () => void;
  saveResult: (wpm: number, accuracy: number) => Promise<void>;
}

export const useTypingStore = create<TypingState>()(
  persist(
    (set, get) => ({
  text: '',
  userInput: '',
  startTime: null,
  endTime: null,
  wpm: 0,
  accuracy: 100,
  errors: 0,
  isFinished: false,
  history: [],
  language: 'en',
  isLoading: false,
  keyStats: {},

  // Ghost Defaults
  mode: 'practice',
  gameState: 'idle',
  ghostWpm: 60,
  ghostProgress: 0,
  soundEnabled: true,
  soundVolume: 80,
  strictMode: false,
  testDurationSec: null,
  textLength: 'medium',
  theme: 'dark',
  isPaused: false,
  pausedAt: null,
  totalPausedMs: 0,

  setText: (text) => set({ text, userInput: '', isFinished: false, startTime: null, endTime: null, history: [], gameState: 'idle', ghostProgress: 0, isPaused: false, pausedAt: null, totalPausedMs: 0 }),

  setMode: (mode) => set({ mode, gameState: 'idle', ghostProgress: 0 }),
  setGhostWpm: (ghostWpm) => set({ ghostWpm }),
  setGhostProgress: (ghostProgress) => set({ ghostProgress }),
  setGameState: (gameState) => set({ gameState }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setSoundVolume: (soundVolume) => set({ soundVolume }),
  setStrictMode: (strictMode) => set({ strictMode }),
  setTestDurationSec: (testDurationSec) => set({ testDurationSec }),
  setTextLength: (textLength) => set({ textLength }),
  setTheme: (theme) => set({ theme }),
  togglePause: () => {
    const { isPaused, pausedAt, startTime } = get();
    if (!startTime) return;
    if (isPaused && pausedAt != null) {
      const added = Date.now() - pausedAt;
      set({ isPaused: false, pausedAt: null, totalPausedMs: get().totalPausedMs + added });
    } else {
      set({ isPaused: true, pausedAt: Date.now() });
    }
  },

  saveResult: async (wpm, accuracy) => {
    try {
      const response = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wpm, accuracy }),
      });
      if (!response.ok) {
        throw new Error('Failed to save result');
      }
    } catch {
      // Ignore transient save failures to keep typing flow uninterrupted.
    }
  },

  fetchNewText: async () => {
    const { language, textLength } = get();
    set({ isLoading: true });
    try {
      const newText = await fetchText(language, textLength);
      set({
        text: newText,
        userInput: '',
        isFinished: false,
        startTime: null,
        endTime: null,
        history: [],
        isLoading: false,
        gameState: 'idle',
        ghostProgress: 0,
        isPaused: false,
        pausedAt: null,
        totalPausedMs: 0
      });
    } catch {
      set({
        text: TEXT_FALLBACKS[language],
        userInput: '',
        isFinished: false,
        startTime: null,
        endTime: null,
        history: [],
        isLoading: false,
        gameState: 'idle',
        ghostProgress: 0,
        isPaused: false,
        pausedAt: null,
        totalPausedMs: 0
      });
    }
  },

  setLanguage: async (language) => {
    const { textLength } = get();
    set({ language, isLoading: true });
    try {
      const newText = await fetchText(language, textLength);
      set({
        text: newText,
        userInput: '',
        isFinished: false,
        startTime: null,
        endTime: null,
        history: [],
        isLoading: false,
        gameState: 'idle',
        ghostProgress: 0,
        isPaused: false,
        pausedAt: null,
        totalPausedMs: 0
      });
    } catch {
      set({
        text: TEXT_FALLBACKS[language],
        userInput: '',
        isFinished: false,
        startTime: null,
        endTime: null,
        history: [],
        isLoading: false,
        gameState: 'idle',
        ghostProgress: 0,
        isPaused: false,
        pausedAt: null,
        totalPausedMs: 0
      });
    }
  },

  setUserInput: (input) => {
    const { text, startTime, isFinished, history, keyStats, mode, gameState, isPaused, totalPausedMs, testDurationSec } = get();
    if (isFinished || gameState === 'lost' || isPaused) return;

    const now = Date.now();
    const newStartTime = startTime || now;
    const elapsedMs = newStartTime ? now - newStartTime - totalPausedMs : 0;
    if (testDurationSec != null && elapsedMs >= testDurationSec * 1000) {
      const errors = input.split('').reduce((acc, char, i) => (char !== text[i] ? acc + 1 : acc), 0);
      const timeMin = elapsedMs / 1000 / 60;
      const wpm = timeMin > 0 ? Math.round((input.length / 5) / timeMin) : 0;
      const accuracy = input.length > 0 ? Math.max(0, ((input.length - errors) / input.length) * 100) : 100;
      if (mode === 'practice') get().saveResult(wpm, accuracy);
      set({
        isFinished: true,
        endTime: now,
        wpm,
        accuracy,
        errors,
        userInput: input,
      });
      return;
    }

    // Start race if needed
    let newGameState = gameState;
    if (mode === 'race' && gameState === 'idle' && input.length > 0) {
      newGameState = 'racing';
    }

    // Calculate stats
    const errors = input.split('').reduce((acc, char, i) => {
      return char !== text[i] ? acc + 1 : acc;
    }, 0);

    // Update Key Stats (Heatmap)
    const newKeyStats = { ...keyStats };
    if (input.length > 0) {
      const lastIndex = input.length - 1;
      const expectedChar = text[lastIndex]?.toLowerCase();
      const typedChar = input[lastIndex]?.toLowerCase();

      if (expectedChar && /[a-zа-я0-9]/i.test(expectedChar)) {
        if (!newKeyStats[expectedChar]) {
          newKeyStats[expectedChar] = { total: 0, errors: 0 };
        }
        newKeyStats[expectedChar].total += 1;
        if (expectedChar !== typedChar) {
          newKeyStats[expectedChar].errors += 1;
        }
      }
    }

    const accuracy = input.length > 0
      ? Math.max(0, ((input.length - errors) / input.length) * 100)
      : 100;

    const timeElapsed = (now - newStartTime - totalPausedMs) / 1000 / 60; // in minutes
    const wpm = timeElapsed > 0 ? Math.round((input.length / 5) / timeElapsed) : 0;

    // Check if finished
    const newIsFinished = input.length === text.length;
    const endTime = newIsFinished ? now : null;

    if (newIsFinished && mode === 'race') {
      newGameState = 'won';
    }

    if (newIsFinished && mode === 'practice') {
      const { saveResult } = get();
      saveResult(wpm, accuracy);
    }

    // Update history every 5 characters or if finished
    let newHistory = history;
    if (input.length % 5 === 0 || newIsFinished) {
      newHistory = [
        ...history,
        { name: Math.round(timeElapsed * 60).toString(), value: wpm }
      ];
    }

    set({
      userInput: input,
      startTime: newStartTime,
      endTime,
      errors,
      accuracy,
      wpm,
      isFinished: newIsFinished,
      history: newHistory,
      keyStats: newKeyStats,
      gameState: newGameState
    });
  },

  startTest: async () => {
    const { fetchNewText } = get();
    await fetchNewText();
  },
}),
    {
      name: STORAGE_KEY,
      partialize: (s) => ({
        language: s.language,
        soundEnabled: s.soundEnabled,
        soundVolume: s.soundVolume,
        strictMode: s.strictMode,
        testDurationSec: s.testDurationSec,
        textLength: s.textLength,
        theme: s.theme,
      }),
    }
  )
);
