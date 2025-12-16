import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface KeyProps {
    label: string;
    width?: number;
    isActive?: boolean;
    isNext?: boolean;
}

export const Key: React.FC<KeyProps> = ({ label, width = 1, isActive, isNext }) => {
    return (
        <motion.div
            initial={false}
            animate={{
                scale: isActive ? 0.95 : 1,
                backgroundColor: isActive
                    ? 'var(--primary)'
                    : isNext
                        ? 'var(--secondary)'
                        : 'var(--card)',
                color: isActive ? 'var(--primary-foreground)' : 'var(--card-foreground)',
            }}
            className={cn(
                "flex items-center justify-center rounded-lg border border-border shadow-sm transition-colors duration-100 select-none text-sm font-medium",
                isActive && "border-primary shadow-inner",
                isNext && "border-secondary ring-2 ring-secondary/20"
            )}
            style={{
                width: `${width * 3}rem`, // Base width unit
                height: '3rem',
            }}
        >
            {label.toUpperCase()}
        </motion.div>
    );
};
