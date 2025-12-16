"use client";

import React from 'react';
import { motion } from 'framer-motion';

interface DataPoint {
    name: string;
    value: number;
}

interface SimpleLineChartProps {
    data: DataPoint[];
    color?: string;
    height?: number;
}

export const SimpleLineChart: React.FC<SimpleLineChartProps> = ({
    data,
    color = "currentColor",
    height = 200
}) => {
    if (!data || data.length === 0) return null;

    const padding = 20;
    // Ensure maxY is never 0 to avoid division by zero
    const maxVal = Math.max(...data.map(d => d.value));
    const maxY = (maxVal === 0 ? 100 : maxVal) * 1.2;

    const getX = (index: number, total: number) => {
        if (total <= 1) return 500; // Center if only one point
        return (index / (total - 1)) * (1000 - padding * 2) + padding;
    };

    const getY = (value: number, max: number) => {
        if (max === 0) return height - padding;
        return height - (value / max) * (height - padding * 2) - padding;
    };

    // Create path
    const points = data.map((d, i) => {
        const x = getX(i, data.length);
        const y = getY(d.value, maxY);
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="w-full h-full flex flex-col" style={{ minHeight: height }}>
            <svg
                viewBox={`0 0 1000 ${height}`}
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
            >
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
                    <line
                        key={tick}
                        x1="0"
                        y1={height - tick * (height - padding * 2) - padding}
                        x2="1000"
                        y2={height - tick * (height - padding * 2) - padding}
                        stroke="currentColor"
                        strokeOpacity="0.1"
                        strokeWidth="1"
                    />
                ))}

                {/* The Line */}
                <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                    d={`M ${points}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Dots */}
                {data.map((d, i) => {
                    const x = getX(i, data.length);
                    const y = getY(d.value, maxY);
                    return (
                        <motion.circle
                            key={i}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.5 + i * 0.1 }}
                            cx={x}
                            cy={y}
                            r="4"
                            fill="var(--background)"
                            stroke={color}
                            strokeWidth="2"
                        />
                    );
                })}
            </svg>

            {/* X Axis Labels */}
            <div className="flex justify-between mt-2 text-xs text-muted-foreground px-2">
                {data.map((d, i) => (
                    <span key={i}>{d.name}</span>
                ))}
            </div>
        </div>
    );
};
