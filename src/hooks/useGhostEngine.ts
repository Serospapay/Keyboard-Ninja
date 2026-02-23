import { useEffect, useRef } from 'react';
import { useTypingStore } from '@/store/useTypingStore';

export const useGhostEngine = () => {
    const mode = useTypingStore((s) => s.mode);
    const gameState = useTypingStore((s) => s.gameState);
    const ghostWpm = useTypingStore((s) => s.ghostWpm);
    const textLength = useTypingStore((s) => s.text.length);

    const rafIdRef = useRef<number | null>(null);

    useEffect(() => {
        if (mode !== 'race' || gameState !== 'racing') {
            rafIdRef.current = null;
            return;
        }

        const updateGhost = () => {
            const startTime = useTypingStore.getState().startTime;
            if (!startTime || textLength === 0) {
                rafIdRef.current = requestAnimationFrame(updateGhost);
                return;
            }

            const now = Date.now();
            const elapsedMinutes = (now - startTime) / 1000 / 60;
            const expectedChars = ghostWpm * 5 * elapsedMinutes;
            const progress = Math.min(100, (expectedChars / textLength) * 100);

            useTypingStore.getState().setGhostProgress(progress);

            if (progress >= 100) {
                useTypingStore.getState().setGameState('lost');
            } else {
                rafIdRef.current = requestAnimationFrame(updateGhost);
            }
        };

        rafIdRef.current = requestAnimationFrame(updateGhost);

        return () => {
            if (rafIdRef.current != null) cancelAnimationFrame(rafIdRef.current);
        };
    }, [mode, gameState, ghostWpm, textLength]);
};
