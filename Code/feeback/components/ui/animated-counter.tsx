'use client';

import { useEffect } from 'react';
import { motion } from '@/lib/motion';
import { useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface AnimatedCounterProps {
    value: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    className?: string;
    formatCompact?: boolean; // New prop for K/M formatting
}

export function AnimatedCounter({
    value,
    decimals = 2,
    prefix = '',
    suffix = '',
    className,
    formatCompact = false
}: AnimatedCounterProps) {
    const spring = useSpring(value, {
        stiffness: 120,
        damping: 14,
    });

    useEffect(() => {
        spring.set(value);
    }, [value, spring]);

    const display = useTransform(spring, (latest) => {
        if (formatCompact) {
            // Use Intl.NumberFormat for compact notation (K, M)
            const formatted = new Intl.NumberFormat('en-US', {
                notation: 'compact',
                compactDisplay: 'short',
                maximumFractionDigits: 1
            }).format(latest);
            return `${prefix}${formatted}${suffix}`;
        }
        return `${prefix}${latest.toFixed(decimals)}${suffix}`;
    });

    return (
        <motion.span className={cn('font-mono font-semibold', className)}>
            {display}
        </motion.span>
    );
}
