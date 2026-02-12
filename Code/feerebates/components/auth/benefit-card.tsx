import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface BenefitCardProps {
    icon: LucideIcon;
    label: string;
    color?: 'lime' | 'cyan';
}

export const BenefitCard = React.memo(({ icon: Icon, label, color = 'lime' }: BenefitCardProps) => {
    const colorClasses = color === 'lime'
        ? 'hover:border-lime-400/30 text-lime-400'
        : 'hover:border-cyan-400/30 text-cyan-400';

    return (
        <div className={cn(
            "p-4 rounded-xl",
            "bg-white/5 backdrop-blur-xl",
            "border border-white/10",
            "transition-all",
            "group",
            colorClasses
        )}>
            <Icon className="w-8 h-8 mx-auto mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-semibold text-foreground">{label}</p>
        </div>
    );
});

BenefitCard.displayName = 'BenefitCard';
