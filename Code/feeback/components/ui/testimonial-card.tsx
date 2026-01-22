'use client';

import { GlassCard } from './glass-card';
import { cn } from '@/lib/utils';

interface TestimonialCardProps {
    name: string;
    role: string;
    avatar?: string;
    content: string;
    rating: number;
    className?: string;
}

export function TestimonialCard({
    name,
    role,
    avatar,
    content,
    rating,
    className
}: TestimonialCardProps) {
    return (
        <GlassCard className={cn('p-6 space-y-4 hover:border-lime-400/30 transition-all duration-300', className)}>
            {/* Star Rating */}
            <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                    <span
                        key={i}
                        className={cn(
                            'text-xl',
                            i < rating ? 'text-lime-400' : 'text-white/20'
                        )}
                    >
                        ★
                    </span>
                ))}
            </div>

            {/* Quote */}
            <p className="text-base text-foreground leading-relaxed italic">
                "{content}"
            </p>

            {/* User Info */}
            <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center text-white font-bold text-lg">
                    {avatar || name.charAt(0)}
                </div>
                <div>
                    <div className="text-sm font-semibold text-foreground">{name}</div>
                    <div className="text-xs text-muted">{role}</div>
                </div>
            </div>
        </GlassCard>
    );
}
