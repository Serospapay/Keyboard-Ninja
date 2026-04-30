"use client";

import { useEffect, useState } from 'react';
import { useTypingStore } from '@/store/useTypingStore';
import { TRANSLATIONS } from '@/lib/translations';
import { cn } from '@/lib/utils';

interface Result {
    id: string;
    wpm: number;
    accuracy: number;
    date: string;
}

export function ResultsHistory({ open, onClose }: { open: boolean; onClose: () => void }) {
    const language = useTypingStore((s) => s.language);
    const [results, setResults] = useState<Result[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasError, setHasError] = useState(false);
    const t = TRANSLATIONS[language];

    useEffect(() => {
        if (!open) return;
        let cancelled = false;

        const loadResults = async () => {
            setLoading(true);
            setHasError(false);
            try {
                const response = await fetch('/api/results');
                if (!response.ok) {
                    throw new Error('Failed to load results');
                }
                const data: unknown = await response.json();
                if (!cancelled) {
                    setResults(Array.isArray(data) ? data.slice(-20).reverse() : []);
                }
            } catch {
                if (!cancelled) {
                    setResults([]);
                    setHasError(true);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadResults();
        return () => {
            cancelled = true;
        };
    }, [open]);

    if (!open) return null;

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString(language === 'uk' ? 'uk-UA' : 'en-US', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <>
            <div className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
            <div
                className={cn(
                    "fixed right-0 top-0 z-50 h-full w-full max-w-sm bg-card border-l border-border shadow-2xl flex flex-col",
                    "animate-in slide-in-from-right duration-200"
                )}
                role="dialog"
                aria-label={t.history}
            >
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h2 className="text-lg font-bold">{t.history}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                        aria-label={t.close}
                    >
                        {t.close}
                    </button>
                </div>
                <div className="flex-1 overflow-auto p-4">
                    {loading ? (
                        <p className="text-muted-foreground text-sm">{t.loading}</p>
                    ) : hasError ? (
                        <p className="text-destructive text-sm">{t.loadResultsError}</p>
                    ) : results.length === 0 ? (
                        <p className="text-muted-foreground text-sm">{t.noResults}</p>
                    ) : (
                        <ul className="space-y-2">
                            {results.map((r) => (
                                <li
                                    key={r.id}
                                    className="flex justify-between items-center py-2 px-3 rounded-lg bg-secondary/30 text-sm"
                                >
                                    <span className="tabular-nums font-bold text-primary">{r.wpm} {t.wpm}</span>
                                    <span className="tabular-nums text-muted-foreground">{Math.round(r.accuracy)}%</span>
                                    <span className="text-muted-foreground text-xs">{formatDate(r.date)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </>
    );
}
