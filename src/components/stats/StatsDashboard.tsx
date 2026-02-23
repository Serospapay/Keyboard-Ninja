"use client";

import { motion } from 'framer-motion';
import { useTypingStore } from '@/store/useTypingStore';
import { SimpleLineChart } from './SimpleLineChart';
import { TRANSLATIONS } from '@/lib/translations';

export const StatsDashboard = () => {
  const wpm = useTypingStore((s) => s.wpm);
  const accuracy = useTypingStore((s) => s.accuracy);
  const errors = useTypingStore((s) => s.errors);
  const history = useTypingStore((s) => s.history);
  const language = useTypingStore((s) => s.language);
  const t = TRANSLATIONS[language];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center justify-between w-full max-w-4xl mx-auto rounded-2xl p-5 md:p-6 gap-6 border border-white/10 dark:border-white/10 bg-white/5 dark:bg-white/5 backdrop-blur-md"
    >
      <div className="flex items-center gap-6 md:gap-8 flex-wrap">
        <div className="flex flex-col min-w-[4.5rem]">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium mb-1">
            {t.wpm}
          </span>
          <span
            className="text-4xl md:text-5xl font-black leading-tight tabular-nums text-amber-400 dark:text-amber-400"
            style={{ textShadow: '0 0 20px rgba(251, 191, 36, 0.3)' }}
          >
            {wpm}
          </span>
        </div>

        <div className="h-12 w-px bg-white/10 dark:bg-white/10 shrink-0" aria-hidden />

        <div className="flex flex-col min-w-[4.5rem]">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium mb-1">
            {t.accuracy}
          </span>
          <span className="text-3xl md:text-4xl font-bold text-primary dark:text-primary leading-tight tabular-nums">
            {Math.round(accuracy)}%
          </span>
        </div>

        <div className="h-12 w-px bg-white/10 dark:bg-white/10 shrink-0" aria-hidden />

        <div className="flex flex-col min-w-[4.5rem]">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium mb-1">
            {t.errors}
          </span>
          <span className="text-3xl md:text-4xl font-bold text-destructive dark:text-destructive leading-tight tabular-nums">
            {errors}
          </span>
        </div>
      </div>

      <div className="w-40 h-12 opacity-60">
        <SimpleLineChart data={history} color="hsl(var(--primary))" height={48} />
      </div>
    </motion.div>
  );
}
