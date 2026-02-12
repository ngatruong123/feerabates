'use client';

import { useEffect, useState, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface AnimatedCounterProps {
    value: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    className?: string;
    formatCompact?: boolean;
}

export function AnimatedCounter({
    value,
    decimals = 2,
    prefix = '',
    suffix = '',
    className,
    formatCompact = false
}: AnimatedCounterProps) {
    // Use state that matches server render initially
    const [displayValue, setDisplayValue] = useState(value);
    const [isClient, setIsClient] = useState(false);
    const previousValue = useRef(value);
    const animationRef = useRef<number | null>(null);

    // Mark when we're on client after hydration
    useEffect(() => {
        setIsClient(true);
    }, []);

    useEffect(() => {
        // Don't animate until hydration is complete
        if (!isClient) return;

        const startValue = previousValue.current;
        const endValue = value;
        const duration = 500; // 500ms animation
        const startTime = performance.now();

        const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out cubic
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = startValue + (endValue - startValue) * easeOut;

            setDisplayValue(currentValue);

            if (progress < 1) {
                animationRef.current = requestAnimationFrame(animate);
            } else {
                previousValue.current = endValue;
            }
        };

        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
        }
        animationRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [value, isClient]);

    const formatValue = (val: number) => {
        if (formatCompact) {
            return new Intl.NumberFormat('en-US', {
                notation: 'compact',
                compactDisplay: 'short',
                maximumFractionDigits: 1
            }).format(val);
        }
        return val.toFixed(decimals);
    };

    return (
        <span className={cn('font-mono font-semibold', className)} suppressHydrationWarning>
            {prefix}{formatValue(displayValue)}{suffix}
        </span>
    );
}

