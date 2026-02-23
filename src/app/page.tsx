"use client";

import { useEffect, useState } from 'react';
import { useTypingStore } from '@/store/useTypingStore';
import type { TestDurationSec } from '@/store/useTypingStore';
import { VirtualKeyboard } from '@/components/keyboard/VirtualKeyboard';
import { TypingArea } from '@/components/typing-test/TypingArea';
import { StatsDashboard } from '@/components/stats/StatsDashboard';
import { RaceTrack } from '@/components/race/RaceTrack';
import { ResultsHistory } from '@/components/stats/ResultsHistory';
import { useGhostEngine } from '@/hooks/useGhostEngine';
import { cn } from '@/lib/utils';
import { TRANSLATIONS } from '@/lib/translations';
import {
  Trophy,
  XCircle,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  History,
  Globe,
  Pause,
  Play,
} from 'lucide-react';

const DURATION_OPTIONS: { value: TestDurationSec; key: keyof typeof TRANSLATIONS.en }[] = [
  { value: 15, key: 'duration15' },
  { value: 30, key: 'duration30' },
  { value: 60, key: 'duration60' },
  { value: 120, key: 'duration120' },
  { value: null, key: 'durationInfinite' },
];

export default function Home() {
  const [historyOpen, setHistoryOpen] = useState(false);

  const fetchNewText = useTypingStore((s) => s.fetchNewText);
  const mode = useTypingStore((s) => s.mode);
  const setMode = useTypingStore((s) => s.setMode);
  const ghostWpm = useTypingStore((s) => s.ghostWpm);
  const setGhostWpm = useTypingStore((s) => s.setGhostWpm);
  const gameState = useTypingStore((s) => s.gameState);
  const language = useTypingStore((s) => s.language);
  const soundEnabled = useTypingStore((s) => s.soundEnabled);
  const setSoundEnabled = useTypingStore((s) => s.setSoundEnabled);
  const soundVolume = useTypingStore((s) => s.soundVolume);
  const setSoundVolume = useTypingStore((s) => s.setSoundVolume);
  const strictMode = useTypingStore((s) => s.strictMode);
  const setStrictMode = useTypingStore((s) => s.setStrictMode);
  const testDurationSec = useTypingStore((s) => s.testDurationSec);
  const setTestDurationSec = useTypingStore((s) => s.setTestDurationSec);
  const textLength = useTypingStore((s) => s.textLength);
  const setTextLength = useTypingStore((s) => s.setTextLength);
  const theme = useTypingStore((s) => s.theme);
  const setTheme = useTypingStore((s) => s.setTheme);
  const isLoading = useTypingStore((s) => s.isLoading);
  const startTime = useTypingStore((s) => s.startTime);
  const isFinished = useTypingStore((s) => s.isFinished);
  const isPaused = useTypingStore((s) => s.isPaused);
  const togglePause = useTypingStore((s) => s.togglePause);
  const setLanguage = useTypingStore((s) => s.setLanguage);
  const t = TRANSLATIONS[language];

  const showPause = startTime != null && !isFinished;

  useGhostEngine();

  useEffect(() => {
    fetchNewText();
  }, [fetchNewText]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        (document.querySelector('[aria-label="Typing input"]') as HTMLInputElement)?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        fetchNewText();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fetchNewText]);

  const pillBase =
    'rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-background';
  const pillInactive =
    'bg-black/5 hover:bg-black/10 text-muted-foreground hover:text-foreground dark:bg-white/5 dark:hover:bg-white/10 dark:text-gray-400 dark:hover:text-white';
  const pillActive = 'bg-primary text-primary-foreground';

  return (
    <main className="h-screen w-full bg-background text-foreground flex flex-col overflow-hidden selection:bg-primary/20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full max-w-6xl mx-auto w-full px-6 py-4 gap-6">

        {/* Top Bar: Logo left, icons right */}
        <header className="flex items-center justify-between shrink-0">
          <h1
            className="text-2xl font-black tracking-tighter uppercase bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent dark:from-white dark:via-white dark:to-primary"
            aria-label={`${t.title} ${t.subtitle}`}
          >
            {t.title}
            {' '}
            <span className="bg-gradient-to-r from-primary to-amber-400 dark:from-primary dark:to-amber-400 bg-clip-text text-transparent">
              {t.subtitle}
            </span>
          </h1>

          <div className="flex items-center gap-1">
            <div className="flex items-center rounded-full bg-white/5 dark:bg-white/5 border border-white/10 dark:border-white/10 p-0.5" role="group" aria-label="Language">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={cn(
                  'min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center transition-colors',
                  language === 'en' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
                )}
                aria-label="English"
                title="EN"
              >
                <Globe className="w-4 h-4" />
                <span className="sr-only">EN</span>
              </button>
              <button
                type="button"
                onClick={() => setLanguage('uk')}
                className={cn(
                  'min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center transition-colors',
                  language === 'uk' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
                )}
                aria-label="Українська"
                title="UK"
              >
                <span className="text-xs font-bold">UK</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={cn(
                'min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center transition-colors bg-white/5 hover:bg-white/10 border border-white/10 text-muted-foreground hover:text-foreground'
              )}
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
              title={theme === 'dark' ? t.themeLight : t.themeDark}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={cn(
                'min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center transition-colors bg-white/5 hover:bg-white/10 border border-white/10',
                soundEnabled ? 'text-foreground' : 'text-muted-foreground'
              )}
              aria-label={soundEnabled ? t.soundOff : t.soundOn}
              title={soundEnabled ? t.soundOff : t.soundOn}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center transition-colors bg-white/5 hover:bg-white/10 border border-white/10 text-muted-foreground hover:text-foreground"
              aria-label={t.history}
              title={t.history}
            >
              <History className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Game Modes: Pills */}
        <div className="flex flex-col gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground w-16">{t.practice}</span>
            <div className="flex rounded-full bg-white/5 dark:bg-white/5 border border-white/10 p-0.5 gap-0.5" role="tablist">
              <button
                role="tab"
                aria-selected={mode === 'practice'}
                onClick={() => setMode('practice')}
                className={cn(pillBase, mode === 'practice' ? pillActive : pillInactive)}
              >
                {t.practice}
              </button>
              <button
                role="tab"
                aria-selected={mode === 'race'}
                onClick={() => setMode('race')}
                className={cn(pillBase, mode === 'race' ? pillActive : pillInactive)}
              >
                {t.race}
              </button>
            </div>
            {mode === 'race' && (
              <div className="flex rounded-full bg-white/5 dark:bg-white/5 border border-white/10 p-0.5 gap-0.5 ml-2" role="group" aria-label={t.botSpeed}>
                {[40, 80, 120].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setGhostWpm(speed)}
                    className={cn(pillBase, 'min-w-[44px]', ghostWpm === speed ? pillActive : pillInactive)}
                  >
                    {speed}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground w-16">{t.duration}</span>
            <div className="flex flex-wrap rounded-full bg-white/5 dark:bg-white/5 border border-white/10 p-0.5 gap-0.5">
              {DURATION_OPTIONS.map(({ value, key }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTestDurationSec(value)}
                  className={cn(pillBase, testDurationSec === value ? pillActive : pillInactive)}
                >
                  {t[key]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground w-16">{t.textLength}</span>
            <div className="flex rounded-full bg-white/5 dark:bg-white/5 border border-white/10 p-0.5 gap-0.5">
              {(['short', 'medium', 'long'] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => setTextLength(len)}
                  className={cn(pillBase, textLength === len ? pillActive : pillInactive)}
                >
                  {t[len]}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 cursor-pointer ml-2">
              <input
                type="checkbox"
                checked={strictMode}
                onChange={(e) => setStrictMode(e.target.checked)}
                className="rounded border-border bg-white/5"
              />
              <span className="text-sm text-muted-foreground">{t.strictMode}</span>
            </label>
            {showPause && (
              <button
                type="button"
                onClick={togglePause}
                className={cn(pillBase, pillInactive, 'flex items-center gap-1.5')}
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                {isPaused ? t.resume : t.pause}
              </button>
            )}
            <div className="flex items-center gap-2 ml-2">
              <input
                type="range"
                min={0}
                max={100}
                value={soundVolume}
                onChange={(e) => setSoundVolume(Number(e.target.value))}
                className="w-20 h-1.5 rounded-lg appearance-none bg-white/10 accent-primary"
                aria-label={t.volume}
              />
              <span className="tabular-nums text-xs text-muted-foreground w-7">{soundVolume}%</span>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center gap-6 md:gap-8 min-h-0">
          <div className="shrink-0">
            {mode === 'race' ? <RaceTrack /> : <StatsDashboard />}
          </div>

          {mode === 'race' && (gameState === 'won' || gameState === 'lost') && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
              <div className="bg-card border border-border p-8 md:p-10 rounded-2xl shadow-2xl text-center max-w-md w-full">
                <div className={cn('flex justify-center mb-4', gameState === 'won' ? 'text-primary' : 'text-destructive')}>
                  {gameState === 'won' ? <Trophy className="w-14 h-14 md:w-16 md:h-16" strokeWidth={1.5} /> : <XCircle className="w-14 h-14 md:w-16 md:h-16" strokeWidth={1.5} />}
                </div>
                <h2 className={cn('text-3xl md:text-4xl font-black mb-2', gameState === 'won' ? 'text-primary' : 'text-destructive')}>
                  {gameState === 'won' ? t.victory : t.defeat}
                </h2>
                <p className="text-muted-foreground mb-8 text-base leading-relaxed">
                  {gameState === 'won' ? t.victoryMessage : t.defeatMessage}
                </p>
                <button
                  onClick={() => fetchNewText()}
                  className="min-h-[48px] px-10 py-3 bg-primary text-primary-foreground font-bold rounded-full hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background active:scale-[0.98]"
                >
                  {t.playAgain}
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 flex items-center justify-center min-h-0">
            {isLoading ? (
              <div className="w-full max-w-5xl mx-auto p-8 flex items-center justify-center">
                <div className="h-8 w-3/4 max-w-2xl bg-white/5 dark:bg-white/5 rounded-full animate-pulse" />
              </div>
            ) : (
              <TypingArea />
            )}
          </div>

          <div className="shrink-0 pb-4">
            <VirtualKeyboard />
          </div>
        </div>
      </div>

      <ResultsHistory open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </main>
  );
}
