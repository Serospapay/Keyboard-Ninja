"use client";

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { useTypingStore } from '@/store/useTypingStore';

// Mock data for now - in real app this would come from history
const data = [
    { name: '1', wpm: 40 },
    { name: '2', wpm: 45 },
    { name: '3', wpm: 55 },
    { name: '4', wpm: 60 },
    { name: '5', wpm: 58 },
    { name: '6', wpm: 65 },
    { name: '7', wpm: 70 },
];

export const StatsDashboard = () => {
    const { wpm, accuracy, errors } = useTypingStore();

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-6xl mx-auto mt-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card border border-border rounded-xl p-6 shadow-lg"
            >
                <h3 className="text-muted-foreground text-sm font-medium uppercase tracking-wider">WPM</h3>
                <div className="text-4xl font-bold text-primary mt-2">{wpm}</div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card border border-border rounded-xl p-6 shadow-lg"
            >
                <h3 className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Accuracy</h3>
                <div className="text-4xl font-bold text-secondary mt-2">{Math.round(accuracy)}%</div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card border border-border rounded-xl p-6 shadow-lg"
            >
                <h3 className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Errors</h3>
                <div className="text-4xl font-bold text-destructive mt-2">{errors}</div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="col-span-1 md:col-span-3 bg-card border border-border rounded-xl p-6 shadow-lg h-[300px]"
            >
                <h3 className="text-muted-foreground text-sm font-medium uppercase tracking-wider mb-4">Progress History</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
                        <XAxis dataKey="name" stroke="var(--muted-foreground)" />
                        <YAxis stroke="var(--muted-foreground)" />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px' }}
                            itemStyle={{ color: 'var(--foreground)' }}
                        />
                        <Line type="monotone" dataKey="wpm" stroke="var(--primary)" strokeWidth={2} dot={{ fill: 'var(--primary)' }} />
                    </LineChart>
                </ResponsiveContainer>
            </motion.div>
        </div>
    );
};
