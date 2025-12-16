import { create } from 'zustand';

interface TypingState {
  text: string;
  userInput: string;
  startTime: number | null;
  endTime: number | null;
  wpm: number;
  accuracy: number;
  errors: number;
  isFinished: boolean;
  
  // Actions
  setText: (text: string) => void;
  setUserInput: (input: string) => void;
  startTest: () => void;
  resetTest: () => void;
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

  setText: (text) => set({ text, userInput: '', isFinished: false, startTime: null, endTime: null }),
  
  setUserInput: (input) => {
    const { text, startTime, isFinished } = get();
    if (isFinished) return;

    // Start timer on first input
    const now = Date.now();
    const newStartTime = startTime || now;

    // Calculate stats
    const errors = input.split('').reduce((acc, char, i) => {
      return char !== text[i] ? acc + 1 : acc;
    }, 0);

    const accuracy = input.length > 0 
      ? Math.max(0, ((input.length - errors) / input.length) * 100) 
      : 100;

    const timeElapsed = (now - newStartTime) / 1000 / 60; // in minutes
    const wpm = timeElapsed > 0 ? Math.round((input.length / 5) / timeElapsed) : 0;

    // Check if finished
    const newIsFinished = input.length === text.length;
    const endTime = newIsFinished ? now : null;

    set({
      userInput: input,
      startTime: newStartTime,
      endTime,
      errors,
      accuracy,
      wpm,
      isFinished: newIsFinished,
    });
  },

  startTest: () => set({ startTime: Date.now(), userInput: '', errors: 0, accuracy: 100, wpm: 0, isFinished: false }),
  resetTest: () => set({ userInput: '', startTime: null, endTime: null, errors: 0, accuracy: 100, wpm: 0, isFinished: false }),
}));
