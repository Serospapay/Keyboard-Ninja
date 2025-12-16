"use client";

import React, { useEffect, useState } from 'react';
import { KEYBOARD_LAYOUT } from '@/lib/keyboardLayout';
import { Key } from './Key';
import { useTypingStore } from '@/store/useTypingStore';

export const VirtualKeyboard = () => {
    const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
    const { text, userInput } = useTypingStore();

    // Determine the next expected character
    const nextCharIndex = userInput.length;
    const nextChar = text[nextCharIndex];

    // Map characters to key codes (simplified mapping)
    // In a real app, we'd need a more robust mapping or look up by char
    // For now, we'll rely on the visual feedback of pressed keys
    // and maybe highlight the expected key if we can map it back to a code.

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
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

    // Helper to find key code for a character (basic implementation)
    const getKeyCodeForChar = (char: string | undefined) => {
        if (!char) return null;
        const lower = char.toLowerCase();
        // Search in layout
        for (const row of KEYBOARD_LAYOUT) {
            for (const keyConfig of row) {
                if (keyConfig.key === lower || (keyConfig.key === char)) {
                    return keyConfig.code;
                }
                // Handle shifted keys (basic)
                if (keyConfig.key === '1' && char === '!') return keyConfig.code;
                // ... add more mappings as needed
            }
        }
        if (char === ' ') return 'Space';
        return null;
    };

    const nextKeyCode = getKeyCodeForChar(nextChar);

    return (
        <div className="flex flex-col gap-2 p-4 bg-background/50 backdrop-blur-sm rounded-xl border border-border/50 shadow-xl">
            {KEYBOARD_LAYOUT.map((row, rowIndex) => (
                <div key={rowIndex} className="flex justify-center gap-2">
                    {row.map((keyConfig) => {
                        const isActive = activeKeys.has(keyConfig.code);
                        const isNext = keyConfig.code === nextKeyCode;

                        return (
                            <Key
                                key={keyConfig.code}
                                label={keyConfig.key}
                                width={keyConfig.width}
                                isActive={isActive}
                                isNext={isNext}
                            />
                        );
                    })}
                </div>
            ))}
        </div>
    );
};
