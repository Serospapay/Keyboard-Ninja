import { useEffect, useRef } from 'react';
import { useTypingStore } from '@/store/useTypingStore';

export const useGhostEngine = () => {
    const {
        mode,
        gameState,
        ghostWpm,
        text,
        setGhostProgress,
        setGameState
    } = useTypingStore();

    const lastUpdateRef = useRef<number | null>(null);

    useEffect(() => {
        if (mode !== 'race' || gameState !== 'racing') {
            lastUpdateRef.current = null;
            return;
        }

        let animationFrameId: number;

        const updateGhost = (timestamp: number) => {
            if (!lastUpdateRef.current) {
                lastUpdateRef.current = timestamp;
            }

            // Better approach: Calculate expected progress based on start time.
            const { startTime } = useTypingStore.getState();

            if (!startTime) return;

            const now = Date.now();
            const elapsedMinutes = (now - startTime) / 1000 / 60;
            const expectedChars = ghostWpm * 5 * elapsedMinutes;
            const progress = Math.min(100, (expectedChars / text.length) * 100);

            setGhostProgress(progress);

            if (progress >= 100) {
                setGameState('lost');
            } else {
                animationFrameId = requestAnimationFrame(updateGhost);
            }
        };

        animationFrameId = requestAnimationFrame(updateGhost);

        return () => {
            cancelAnimationFrame(animationFrameId);
        };
    }, [mode, gameState, ghostWpm, text.length, setGhostProgress, setGameState]);
};
