import { cn } from '@/lib/utils';

interface SectionTagProps {
    children: React.ReactNode;
    variant?: 'default' | 'lime' | 'cyan';
    className?: string;
}

export function SectionTag({ children, variant = 'default', className }: SectionTagProps) {
    const variants = {
        default: 'border-white/30 text-muted',
        lime: 'border-lime-400/40 text-lime-400',
        cyan: 'border-cyan-400/40 text-cyan-400'
    };

    return (
        <div
            className={cn(
                // Stadium shape with border
                'inline-flex items-center px-4 py-1.5 rounded-full border-2',
                // Typography
                'text-xs font-semibold uppercase tracking-wider',
                // Variant styling
                variants[variant],
                // Custom classes
                className
            )}
        >
            {children}
        </div>
    );
}
