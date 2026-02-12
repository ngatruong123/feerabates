import { cn } from '@/lib/utils';
import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    variant?: 'default' | 'highlight' | 'success' | 'warning';
    className?: string;
}

export function GlassCard({
    children,
    variant = 'default',
    className,
    ...props
}: GlassCardProps) {
    const variants = {
        default: 'border-white/[0.12]',
        highlight: 'border-cyan-400/30 bg-cyan-400/[0.08]',
        success: 'border-emerald-400/30 bg-emerald-400/[0.08]',
        warning: 'border-orange-400/30 bg-orange-400/[0.08]'
    };

    return (
        <div
            className={cn(
                // Base glass effect - stronger blur and background
                'rounded-2xl border-[1.5px] backdrop-blur-xl bg-white/[0.04]',
                // Enhanced 3D glass effect with top highlight
                'shadow-[0_8px_32px_oklch(0%_0_0/0.12)]',
                'shadow-[inset_0_1px_1px_oklch(100%_0_0/0.15)]',
                // Bottom glow for depth
                'shadow-[0_0_0_1px_oklch(0%_0_0/0.05)_inset]',
                // Smooth transitions
                'transition-all duration-300 ease-out',
                // Enhanced hover effect with elevation
                'hover:bg-white/[0.06] hover:border-white/[0.18]',
                'hover:shadow-[0_12px_40px_oklch(0%_0_0/0.16)]',
                'hover:shadow-[0_0_60px_oklch(65%_0.18_210/0.15)]',
                'hover:-translate-y-0.5',
                // Variant-specific styling
                variants[variant],
                // Custom classes
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}
