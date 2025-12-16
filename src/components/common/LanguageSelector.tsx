"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { useTypingStore } from '@/store/useTypingStore';
import { Language } from '@/lib/keyboardLayout';
import { cn } from '@/lib/utils';

export const LanguageSelector = () => {
    const { language, setLanguage } = useTypingStore();

    const languages: { id: Language; label: string; flag: string }[] = [
        { id: 'en', label: 'English', flag: '🇺🇸' },
        { id: 'uk', label: 'Українська', flag: '🇺🇦' },
    ];

    return (
        <div className="flex items-center gap-1 bg-secondary/30 rounded-full p-1">
            {languages.map((lang) => (
                <button
                    key={lang.id}
                    onClick={() => setLanguage(lang.id)}
                    className={cn(
                        "relative px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-2",
                        language === lang.id
                            ? "text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    {language === lang.id && (
                        <motion.div
                            layoutId="activeLanguage"
                            className="absolute inset-0 bg-primary rounded-full shadow-sm"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                    )}
                    <span className="relative z-10">{lang.flag}</span>
                    <span className="relative z-10">{lang.label}</span>
                </button>
            ))}
        </div>
    );
};
