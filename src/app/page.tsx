"use client";

import { useEffect } from 'react';
import { useTypingStore } from '@/store/useTypingStore';
import { VirtualKeyboard } from '@/components/keyboard/VirtualKeyboard';
import { TypingArea } from '@/components/typing-test/TypingArea';
import { StatsDashboard } from '@/components/stats/StatsDashboard';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { RaceTrack } from '@/components/race/RaceTrack';
import { useGhostEngine } from '@/hooks/useGhostEngine';
import { cn } from '@/lib/utils';
import { TRANSLATIONS } from '@/lib/translations';

export default function Home() {
  const { fetchNewText, mode, setMode, ghostWpm, setGhostWpm, gameState, language } = useTypingStore();
  const t = TRANSLATIONS[language];

  // Initialize Ghost Engine
  useGhostEngine();

  // Initial text fetch
  useEffect(() => {
    fetchNewText();
  }, [fetchNewText]);

  return (
    <main className="h-screen w-full bg-background text-foreground flex flex-col overflow-hidden selection:bg-primary/20">
      {/* Ambient Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full max-w-6xl mx-auto w-full p-6 gap-4">

        {/* Header */}
        <header className="flex items-center justify-between py-2 shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-black tracking-tighter text-foreground/90 uppercase">
              {t.title}<span className="text-primary">{t.subtitle}</span>
            </h1>
            <div className="h-4 w-px bg-border" />

            {/* Mode Switcher */}
            <div className="flex bg-secondary/30 rounded-lg p-1 gap-1">
              <button
                onClick={() => setMode('practice')}
                className={cn(
                  "px-3 py-1 text-xs font-bold rounded-md transition-all",
                  mode === 'practice' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t.practice}
              </button>
              <button
                onClick={() => setMode('race')}
                className={cn(
                  "px-3 py-1 text-xs font-bold rounded-md transition-all",
                  mode === 'race' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t.race}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {mode === 'race' && (
              <div className="flex items-center gap-2 mr-4">
                <span className="text-xs font-bold text-muted-foreground uppercase">{t.botSpeed}</span>
                <div className="flex bg-secondary/30 rounded-lg p-1 gap-1">
                  {[40, 80, 120].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => setGhostWpm(speed)}
                      className={cn(
                        "px-2 py-1 text-[10px] font-bold rounded-md transition-all min-w-[40px]",
                        ghostWpm === speed
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <LanguageSelector />
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col justify-center gap-8 min-h-0">

          {/* Stats or Race Track */}
          <div className="shrink-0">
            {mode === 'race' ? <RaceTrack /> : <StatsDashboard />}
          </div>

          {/* Game State Overlay for Race */}
          {mode === 'race' && (gameState === 'won' || gameState === 'lost') && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
              <div className="bg-card border border-border p-8 rounded-2xl shadow-2xl text-center max-w-md w-full">
                <div className="text-6xl mb-4">{gameState === 'won' ? '🏆' : '💀'}</div>
                <h2 className={cn("text-4xl font-black mb-2", gameState === 'won' ? "text-primary" : "text-destructive")}>
                  {gameState === 'won' ? t.victory : t.defeat}
                </h2>
                <p className="text-muted-foreground mb-6">
                  {gameState === 'won' ? t.victoryMessage : t.defeatMessage}
                </p>
                <button
                  onClick={() => fetchNewText()}
                  className="px-8 py-3 bg-primary text-primary-foreground font-bold rounded-full hover:scale-105 transition-transform"
                >
                  {t.playAgain}
                </button>
              </div>
            </div>
          )}

          {/* Typing Area */}
          <div className="flex-1 flex items-center justify-center min-h-0">
            <TypingArea />
          </div>

          {/* Keyboard */}
          <div className="shrink-0 pb-4">
            <VirtualKeyboard />
          </div>

        </div>
      </div>
    </main>
  );
}
