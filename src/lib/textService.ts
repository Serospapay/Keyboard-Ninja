import { Language } from './keyboardLayout';
import type { TextLength } from '@/store/useTypingStore';

export const fetchText = async (language: Language, length: TextLength = 'medium'): Promise<string> => {
    try {
        const base = typeof window !== 'undefined' ? '' : process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
        const response = await fetch(`${base}/api/text?lang=${language}&length=${length}`);
        if (!response.ok) throw new Error('Failed to fetch text');
        const { text } = await response.json();
        return text;
    } catch {
        throw new Error('Text request failed');
    }
};
