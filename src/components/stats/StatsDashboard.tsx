"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { useTypingStore } from '@/store/useTypingStore';
import { SimpleLineChart } from './SimpleLineChart';
import { TRANSLATIONS } from '@/lib/translations';

export const StatsDashboard = () => {
    const { wpm, accuracy, errors, history, language } = useTypingStore();
    const t = TRANSLATIONS[language];

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between w-full max-w-4xl mx-auto bg-background/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-2xl"
        >
            <div className="flex items-center gap-8">
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{t.wpm}</span>
                    <span className="text-4xl font-black text-primary leading-none">{wpm}</span>
                </div>

                <div className="h-8 w-px bg-white/10" />

                <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{t.accuracy}</span>
                    <span className="text-2xl font-bold text-secondary leading-none">{Math.round(accuracy)}%</span>
                </div>

                <div className="h-8 w-px bg-white/10" />

                <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{t.errors}</span>
                    <span className="text-2xl font-bold text-destructive leading-none">{errors}</span>
                </div>
            </div>

            {/* Mini Sparkline */}
            <div className="w-48 h-12 opacity-50">
                <SimpleLineChart data={history} color="hsl(var(--primary))" height={48} />
            </div>
        </motion.div>
    );
};
