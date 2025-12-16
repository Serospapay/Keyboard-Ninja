import { useRef, useEffect, useCallback } from 'react';

export const useTypingSound = (enabled: boolean = true) => {
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        // Initialize AudioContext on user interaction if needed, 
        // but here we just prepare the ref.
        // Real initialization often needs a user gesture, but we can try lazy init.
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioContextClass) {
            audioContextRef.current = new AudioContextClass();
        }

        return () => {
            audioContextRef.current?.close();
        };
    }, []);

    const playSound = useCallback(() => {
        if (!enabled || !audioContextRef.current) return;

        const ctx = audioContextRef.current;

        // Resume context if suspended (browser policy)
        if (ctx.state === 'suspended') {
            ctx.resume();
        }

        const t = ctx.currentTime;

        // Oscillator for the "thock" body
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);

        // Filter to dampen the sound (make it less "chiptune", more "switch")
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, t);
        filter.frequency.exponentialRampToValueAtTime(100, t + 0.1);

        // Envelope (Attack, Decay)
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.3, t + 0.01); // Attack
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1); // Decay

        // Connect graph
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        // Play
        osc.start(t);
        osc.stop(t + 0.1);

        // Secondary "click" (high frequency noise/pop)
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();

        clickOsc.type = 'sine';
        clickOsc.frequency.setValueAtTime(2000, t);
        clickOsc.frequency.exponentialRampToValueAtTime(1000, t + 0.02);

        clickGain.gain.setValueAtTime(0, t);
        clickGain.gain.linearRampToValueAtTime(0.05, t + 0.005);
        clickGain.gain.exponentialRampToValueAtTime(0.01, t + 0.02);

        clickOsc.connect(clickGain);
        clickGain.connect(ctx.destination);

        clickOsc.start(t);
        clickOsc.stop(t + 0.02);

    }, [enabled]);

    return { playSound };
};
