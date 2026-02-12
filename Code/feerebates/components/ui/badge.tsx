import { cn } from '@/lib/utils';

export interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'success' | 'warning' | 'danger';
    className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
    const variants = {
        default: 'bg-white/10 text-foreground',
        success: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
        warning: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
        danger: 'bg-red-500/10 text-red-400 border border-red-500/20'
    };

    return (
        <span
            className={cn(
                'inline-flex items-center px-2 py-1 rounded text-xs font-medium',
                variants[variant],
                className
            )}
        >
            {children}
        </span>
    );
}
