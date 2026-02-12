import { cn } from '@/lib/utils';

interface StatPillProps {
    icon?: React.ReactNode;
    label: string;
    value: string;
    variant?: 'default' | 'success';
    className?: string;
}

export function StatPill({ icon, label, value, variant = 'default', className }: StatPillProps) {
    const variants = {
        default: 'bg-white/5 border-white/10',
        success: 'bg-lime-400/10 border-lime-400/20'
    };

    return (
        <div
            className={cn(
                // Base styling
                'inline-flex items-center gap-2 px-4 py-2 rounded-full border',
                // Background and border
                variants[variant],
                // Custom classes
                className
            )}
        >
            {icon && <span className="text-lime-400">{icon}</span>}
            <div className="flex items-center gap-2">
                <span className="text-xs text-muted">{label}:</span>
                <span className="text-sm font-semibold text-lime-400">{value}</span>
            </div>
        </div>
    );
}
