"use client";

import { useEffect, useState } from 'react';
import { KEYBOARD_LAYOUTS } from '@/lib/keyboardLayout';
import { useTypingStore } from '@/store/useTypingStore';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export const VirtualKeyboard = () => {
    const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
    const text = useTypingStore((s) => s.text);
    const userInput = useTypingStore((s) => s.userInput);
    const language = useTypingStore((s) => s.language);
    const keyStats = useTypingStore((s) => s.keyStats);

    // Determine the next expected character
    const nextCharIndex = userInput.length;
    const nextChar = text[nextCharIndex];

    const layout = KEYBOARD_LAYOUTS[language] || KEYBOARD_LAYOUTS.en;

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.repeat) return;
            setActiveKeys((prev) => new Set(prev).add(e.code));
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            setActiveKeys((prev) => {
                const next = new Set(prev);
                next.delete(e.code);
                return next;
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    const getKeyColor = (keyChar: string) => {
        if (!keyChar) return null;

        const lowerChar = keyChar.toLowerCase();
        const stats = keyStats?.[lowerChar];

        if (stats && stats.total > 0) {
            const errorRate = stats.errors / stats.total;
            // Interpolate between default and red based on error rate
            // Max redness at 20% error rate for visibility
            const intensity = Math.min(1, errorRate * 5);
            if (intensity > 0) {
                return `rgba(239, 68, 68, ${intensity * 0.5})`; // Red with opacity
            }
        }
        return null;
    };

    return (
        <div className="flex flex-col gap-2 md:gap-2.5 p-4 md:p-5 bg-background/50 backdrop-blur-sm rounded-xl border border-border/50 shadow-xl max-w-4xl mx-auto" role="img" aria-hidden="true">
            {layout.map((row, rowIndex) => (
                <div key={rowIndex} className="flex justify-center gap-1.5 md:gap-2">
                    {row.map((keyConfig) => {
                        const isActive = activeKeys.has(keyConfig.code);
                        const isNext = keyConfig.key.toLowerCase() === nextChar?.toLowerCase();
                        const heatmapColor = getKeyColor(keyConfig.key);

                        const keySize = 2.75;
                        const keyWidth = keyConfig.width ? `${keyConfig.width * keySize}rem` : `${keySize}rem`;
                        return (
                            <motion.div
                                key={keyConfig.code}
                                style={{ width: keyWidth, minWidth: keyWidth, height: '2.75rem' }}
                                animate={{
                                    scale: isActive ? 0.95 : 1,
                                    backgroundColor: isActive
                                        ? "hsl(var(--primary))"
                                        : isNext
                                            ? "hsl(var(--primary) / 0.3)"
                                            : heatmapColor || "hsl(var(--secondary) / 0.3)",
                                }}
                                className={cn(
                                    "flex items-center justify-center rounded-lg text-xs md:text-sm font-bold transition-colors duration-100 select-none border border-border/30 touch-manipulation",
                                    isActive ? "text-primary-foreground border-primary" : "text-foreground",
                                    isNext && "border-primary/50 shadow-[0_0_10px_hsl(var(--primary)_/_0.3)]"
                                )}
                            >
                                {keyConfig.key}
                            </motion.div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
};
