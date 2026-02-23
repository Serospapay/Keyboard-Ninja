"use client";

import { useEffect } from 'react';
import { useTypingStore } from '@/store/useTypingStore';

export function ThemeSync() {
    const theme = useTypingStore((s) => s.theme);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'light') {
            root.classList.add('light');
            root.classList.remove('dark');
        } else {
            root.classList.remove('light');
            root.classList.add('dark');
        }
    }, [theme]);

    return null;
}
