import React from 'react';
import { motion } from 'framer-motion';
import { useTypingStore } from '@/store/useTypingStore';
import { TRANSLATIONS } from '@/lib/translations';

export const RaceTrack = () => {
    const { userInput, text, ghostProgress, mode, language } = useTypingStore();
    const t = TRANSLATIONS[language];

    if (mode !== 'race') return null;

    const userProgress = Math.min(100, (userInput.length / text.length) * 100);

    return (
        <div className="w-full max-w-5xl mx-auto mb-8 flex flex-col gap-4 bg-background/40 backdrop-blur-sm border border-white/10 p-6 rounded-2xl shadow-xl">
            {/* Header */}
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <span>{t.raceTrack}</span>
                <span>{t.target}</span>
            </div>

            {/* Tracks Container */}
            <div className="relative flex flex-col gap-6">

                {/* Ghost Track */}
                <div className="relative h-2 bg-secondary/20 rounded-full overflow-visible">
                    <div className="absolute top-1/2 -translate-y-1/2 left-0 text-xs font-bold text-destructive -ml-8">{t.bot}</div>

                    {/* Progress Bar */}
                    <motion.div
                        className="absolute top-0 left-0 h-full bg-destructive/50 rounded-full"
                        style={{ width: `${ghostProgress}%` }}
                        animate={{ width: `${ghostProgress}%` }}
                        transition={{ type: "tween", ease: "linear", duration: 0.1 }}
                    />

                    {/* Avatar */}
                    <motion.div
                        className="absolute top-1/2 -translate-y-1/2 w-8 h-8 bg-destructive rounded-full border-2 border-background shadow-lg flex items-center justify-center text-lg z-10"
                        style={{ left: `${ghostProgress}%` }}
                        animate={{ left: `${ghostProgress}%` }}
                        transition={{ type: "tween", ease: "linear", duration: 0.1 }}
                    >
                        🤖
                    </motion.div>
                </div>

                {/* User Track */}
                <div className="relative h-2 bg-secondary/20 rounded-full overflow-visible">
                    <div className="absolute top-1/2 -translate-y-1/2 left-0 text-xs font-bold text-primary -ml-8">{t.you}</div>

                    {/* Progress Bar */}
                    <motion.div
                        className="absolute top-0 left-0 h-full bg-primary/50 rounded-full"
                        style={{ width: `${userProgress}%` }}
                        animate={{ width: `${userProgress}%` }}
                        transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    />

                    {/* Avatar */}
                    <motion.div
                        className="absolute top-1/2 -translate-y-1/2 w-8 h-8 bg-primary rounded-full border-2 border-background shadow-lg flex items-center justify-center text-lg z-10"
                        style={{ left: `${userProgress}%` }}
                        animate={{ left: `${userProgress}%` }}
                        transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    >
                        🏎️
                    </motion.div>
                </div>

            </div>
        </div>
    );
};
