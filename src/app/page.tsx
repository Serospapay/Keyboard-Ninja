"use client";

import { useEffect } from 'react';
import { VirtualKeyboard } from '@/components/keyboard/VirtualKeyboard';
import { TypingArea } from '@/components/typing-test/TypingArea';
import { StatsDashboard } from '@/components/stats/StatsDashboard';
import { useTypingStore } from '@/store/useTypingStore';

const SAMPLE_TEXT = "The quick brown fox jumps over the lazy dog. Programming is the art of telling another human what one wants the computer to do. Clean code always looks like it was written by someone who cares.";

export default function Home() {
  const { setText } = useTypingStore();

  useEffect(() => {
    setText(SAMPLE_TEXT);
  }, [setText]);

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center py-12 px-4 selection:bg-primary/20">
      <div className="w-full max-w-7xl flex flex-col items-center gap-12">
        <header className="text-center space-y-4">
          <h1 className="text-6xl font-black tracking-tighter bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent animate-gradient bg-300%">
            KEYBOARD NINJA
          </h1>
          <p className="text-muted-foreground text-lg">Master the art of touch typing</p>
        </header>

        <div className="w-full flex flex-col gap-8">
          <StatsDashboard />
          <TypingArea />
          <VirtualKeyboard />
        </div>
      </div>
    </main>
  );
}
