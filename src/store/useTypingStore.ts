import { create } from 'zustand';
import { Language } from '@/lib/keyboardLayout';
import { fetchText } from '@/lib/textService';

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

  // Ghost Mode State
  mode: 'practice' | 'race';
  gameState: 'idle' | 'racing' | 'won' | 'lost';
  ghostWpm: number;
  ghostProgress: number; // 0-100

  // Actions
  setText: (text: string) => void;
  setUserInput: (input: string) => void;
  startTest: () => Promise<void>;
  resetTest: () => Promise<void>;
  setLanguage: (lang: Language) => Promise<void>;
  fetchNewText: () => Promise<void>;

  // Ghost Actions
  setMode: (mode: 'practice' | 'race') => void;
  setGhostWpm: (wpm: number) => void;
  setGhostProgress: (progress: number) => void;
  setGameState: (state: 'idle' | 'racing' | 'won' | 'lost') => void;
}

export const useTypingStore = create<TypingState>((set, get) => ({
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

  setText: (text) => set({ text, userInput: '', isFinished: false, startTime: null, endTime: null, history: [], gameState: 'idle', ghostProgress: 0 }),

  setMode: (mode) => set({ mode, gameState: 'idle', ghostProgress: 0 }),
  setGhostWpm: (ghostWpm) => set({ ghostWpm }),
  setGhostProgress: (ghostProgress) => set({ ghostProgress }),
  setGameState: (gameState) => set({ gameState }),

  fetchNewText: async () => {
    const { language } = get();
    set({ isLoading: true });
    const newText = await fetchText(language);
    set({
      text: newText,
      userInput: '',
      isFinished: false,
      startTime: null,
      endTime: null,
      history: [],
      isLoading: false,
      gameState: 'idle',
      ghostProgress: 0
    });
  },

  setLanguage: async (language) => {
    set({ language, isLoading: true });
    const newText = await fetchText(language);
    set({
      text: newText,
      userInput: '',
      isFinished: false,
      startTime: null,
      endTime: null,
      history: [],
      isLoading: false,
      gameState: 'idle',
      ghostProgress: 0
    });
  },

  setUserInput: (input) => {
    const { text, startTime, isFinished, history, keyStats, mode, gameState } = get();
    if (isFinished || gameState === 'lost') return;

    // Start timer on first input
    const now = Date.now();
    const newStartTime = startTime || now;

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

    const timeElapsed = (now - newStartTime) / 1000 / 60; // in minutes
    const wpm = timeElapsed > 0 ? Math.round((input.length / 5) / timeElapsed) : 0;

    // Check if finished
    const newIsFinished = input.length === text.length;
    const endTime = newIsFinished ? now : null;

    if (newIsFinished && mode === 'race') {
      newGameState = 'won';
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

  resetTest: async () => {
    const { fetchNewText } = get();
    await fetchNewText();
  },
}));
