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
            if (rafIdRef.current != null) {
                cancelAnimationFrame(rafIdRef.current);
            }
            rafIdRef.current = null;
            return;
        }

        const updateGhost = () => {
            const { startTime, totalPausedMs, isPaused, pausedAt } = useTypingStore.getState();
            if (!startTime || textLength === 0) {
                rafIdRef.current = requestAnimationFrame(updateGhost);
                return;
            }

            const now = Date.now();
            const pausedOffset = isPaused && pausedAt != null ? now - pausedAt : 0;
            const elapsedMs = Math.max(0, now - startTime - totalPausedMs - pausedOffset);
            const elapsedMinutes = elapsedMs / 1000 / 60;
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
