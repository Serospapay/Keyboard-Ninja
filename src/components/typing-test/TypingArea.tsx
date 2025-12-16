"use client";

import React, { useEffect, useRef } from 'react';
import { useTypingStore } from '@/store/useTypingStore';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTypingSound } from '@/hooks/useTypingSound';

export const TypingArea = () => {
    const { text, userInput, setUserInput, isFinished, startTest } = useTypingStore();
    const inputRef = useRef<HTMLInputElement>(null);
    const { playSound } = useTypingSound();

    // Focus input on mount and click
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    const handleClick = () => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        if (newValue.length > userInput.length) {
            playSound();
        }
        setUserInput(newValue);
    };

    // Render text with highlighting
    const renderText = () => {
        return text.split('').map((char, index) => {
            let className = "text-muted-foreground/50"; // pending

            if (index < userInput.length) {
                const userChar = userInput[index];
                if (userChar === char) {
                    className = "text-primary"; // correct
                } else {
                    className = "text-destructive bg-destructive/10"; // incorrect
                }
            } else if (index === userInput.length) {
                className = "text-foreground bg-primary/20 animate-pulse"; // current cursor
            }

            return (
                <span key={index} className={cn("transition-colors duration-100", className)}>
                    {char}
                </span>
            );
        });
    };

    return (
        <div
            className="relative w-full max-w-5xl mx-auto p-8 flex items-center justify-center outline-none group"
            onClick={handleClick}
        >
            {/* Focus Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-secondary/5 to-primary/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />

            {/* Hidden input to capture typing */}
            <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={handleChange}
                className="absolute opacity-0 w-full h-full cursor-default"
                autoFocus
                disabled={isFinished}
            />

            <div className="relative z-10 text-2xl md:text-3xl font-mono leading-relaxed tracking-wide text-center break-words w-full">
                {renderText()}
            </div>

            {isFinished && (
                <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="absolute inset-0 bg-background/60 backdrop-blur-sm rounded-3xl" />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="relative bg-card border border-border p-8 rounded-2xl shadow-2xl text-center"
                    >
                        <h2 className="text-3xl font-black text-primary mb-2">COMPLETE</h2>
                        <p className="text-muted-foreground mb-6">Great run! Ready for the next level?</p>
                        <button
                            onClick={startTest}
                            className="px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/25"
                        >
                            Restart Mission
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
};
