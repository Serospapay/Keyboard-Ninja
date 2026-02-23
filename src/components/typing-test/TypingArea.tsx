"use client";

import { useEffect, useRef, useMemo } from 'react';
import { useTypingStore } from '@/store/useTypingStore';
import { cn } from '@/lib/utils';
import { TRANSLATIONS } from '@/lib/translations';
import { motion } from 'framer-motion';
import { useTypingSound } from '@/hooks/useTypingSound';

function Caret() {
  return (
    <motion.span
      layout
      className="inline-block w-[2px] h-8 md:h-9 bg-primary align-middle -mb-1 mx-0.5"
      animate={{ opacity: [1, 0] }}
      transition={{ repeat: Infinity, duration: 1 }}
      aria-hidden
    />
  );
}

export const TypingArea = () => {
  const text = useTypingStore((s) => s.text);
  const userInput = useTypingStore((s) => s.userInput);
  const setUserInput = useTypingStore((s) => s.setUserInput);
  const isFinished = useTypingStore((s) => s.isFinished);
  const startTest = useTypingStore((s) => s.startTest);
  const language = useTypingStore((s) => s.language);
  const soundEnabled = useTypingStore((s) => s.soundEnabled);
  const soundVolume = useTypingStore((s) => s.soundVolume);
  const strictMode = useTypingStore((s) => s.strictMode);
  const isPaused = useTypingStore((s) => s.isPaused);
  const testDurationSec = useTypingStore((s) => s.testDurationSec);
  const startTime = useTypingStore((s) => s.startTime);
  const totalPausedMs = useTypingStore((s) => s.totalPausedMs);
  const togglePause = useTypingStore((s) => s.togglePause);
  const t = TRANSLATIONS[language];
  const inputRef = useRef<HTMLInputElement>(null);
  const { playSound } = useTypingSound(soundEnabled, soundVolume);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    if (!testDurationSec || !startTime || isFinished || isPaused) return;
    const id = setInterval(() => {
      const now = Date.now();
      const elapsed = now - startTime - totalPausedMs;
      if (elapsed >= testDurationSec * 1000) {
        const state = useTypingStore.getState();
        const input = state.userInput;
        const textState = state.text;
        const errors = input.split('').reduce((acc, char, i) => (char !== textState[i] ? acc + 1 : acc), 0);
        const timeMin = (testDurationSec * 1000) / 1000 / 60;
        const wpm = Math.round((input.length / 5) / timeMin);
        const accuracy = input.length > 0 ? Math.max(0, ((input.length - errors) / input.length) * 100) : 100;
        if (state.mode === 'practice') state.saveResult(wpm, accuracy);
        useTypingStore.setState({
          isFinished: true,
          endTime: now,
          wpm,
          accuracy,
          errors,
        });
      }
    }, 200);
    return () => clearInterval(id);
  }, [testDurationSec, startTime, isFinished, isPaused, totalPausedMs]);

  const handleClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (strictMode && e.code === 'Backspace') {
      e.preventDefault();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isPaused) return;
    const newValue = e.target.value;
    if (strictMode && newValue.length < userInput.length) return;
    if (newValue.length > userInput.length) {
      playSound();
    }
    setUserInput(newValue);
  };

  const chars = useMemo(() => text.split(''), [text]);

  const renderedContent = useMemo(() => {
    const parts: React.ReactNode[] = [];
    chars.forEach((char, index) => {
      if (index === userInput.length) {
        parts.push(<Caret key="caret" />);
      }
      let className = 'text-muted-foreground/50';
      if (index < userInput.length) {
        const userChar = userInput[index];
        className = userChar === char ? 'text-primary' : 'text-destructive bg-destructive/10';
      } else if (index === userInput.length) {
        className = 'text-foreground';
      }
      parts.push(
        <span key={index} className={cn('transition-colors duration-75', className)}>
          {char}
        </span>
      );
    });
    if (userInput.length === text.length && text.length > 0) {
      parts.push(<Caret key="caret-end" />);
    }
    return parts;
  }, [text, userInput, chars]);

  return (
    <div
      className="relative w-full max-w-4xl mx-auto px-6 py-10 flex items-center justify-center outline-none group rounded-2xl focus-within:ring-2 focus-within:ring-primary/20 focus-within:ring-offset-2 focus-within:ring-offset-background"
      onClick={handleClick}
      tabIndex={-1}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 rounded-2xl opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300" />

      <input
        ref={inputRef}
        type="text"
        value={userInput}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className="absolute opacity-0 w-full h-full cursor-text"
        autoFocus
        disabled={isFinished || isPaused}
        aria-label="Typing input"
      />

      <motion.div
        layout
        className={cn(
          'relative z-10 font-mono text-center break-words w-full max-w-[65ch] leading-relaxed tracking-wide',
          'text-3xl md:text-4xl',
          isPaused && 'opacity-70'
        )}
      >
        {renderedContent}
      </motion.div>

      {isPaused && (
        <div className="absolute inset-0 flex items-center justify-center z-20 rounded-2xl bg-background/70 backdrop-blur-sm">
          <div className="bg-card border border-border px-6 py-4 rounded-xl shadow-xl">
            <p className="text-sm font-bold text-muted-foreground mb-3">{t.paused}</p>
            <button
              type="button"
              onClick={togglePause}
              className="min-h-[44px] px-6 py-2 bg-primary text-primary-foreground font-bold rounded-full hover:bg-primary/90 transition-colors"
            >
              {t.resume}
            </button>
          </div>
        </div>
      )}

      {isFinished && (
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm rounded-3xl" />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative bg-card border border-border p-8 md:p-10 rounded-2xl shadow-2xl text-center max-w-md"
          >
            <h2 className="text-2xl md:text-3xl font-black text-primary mb-3">{t.complete}</h2>
            <p className="text-muted-foreground mb-8 text-base leading-relaxed">{t.completeMessage}</p>
            <button
              onClick={startTest}
              className="min-h-[48px] px-10 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background active:scale-[0.98]"
            >
              {t.restartMission}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};
