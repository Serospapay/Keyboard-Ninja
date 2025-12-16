"use client";

import React, { useEffect, useRef } from 'react';
import { useTypingStore } from '@/store/useTypingStore';
import { cn } from '@/lib/utils';

export const TypingArea = () => {
    const { text, userInput, setUserInput, isFinished, startTest } = useTypingStore();
    const inputRef = useRef<HTMLInputElement>(null);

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
        setUserInput(e.target.value);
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
            className="relative w-full max-w-4xl mx-auto p-8 min-h-[200px] flex items-center justify-center text-3xl font-mono leading-relaxed cursor-text outline-none"
            onClick={handleClick}
        >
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

            <div className="flex flex-wrap break-all whitespace-pre-wrap">
                {renderText()}
            </div>

            {isFinished && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-10">
                    <div className="text-center">
                        <h2 className="text-4xl font-bold text-primary mb-4">Test Finished!</h2>
                        <button
                            onClick={startTest}
                            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
