import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const buttonVariants = cva(
    'inline-flex items-center justify-center rounded-lg font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-50 disabled:pointer-events-none',
    {
        variants: {
            variant: {
                primary: 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white hover:shadow-lg hover:shadow-cyan-500/50',
                secondary: 'bg-white/10 border border-white/20 hover:bg-white/15',
                outline: 'border border-white/20 hover:bg-white/10 hover:border-white/30',
                ghost: 'hover:bg-white/10',
                danger: 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20'
            },
            size: {
                sm: 'h-9 px-3 text-sm',
                md: 'h-11 px-4 text-base',
                lg: 'h-[44px] px-6 text-lg'
            }
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md'
        }
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    href?: string;
}

export function Button({
    className,
    variant,
    size,
    href,
    children,
    ...props
}: ButtonProps) {
    if (href) {
        return (
            <Link
                href={href}
                className={cn(buttonVariants({ variant, size }), className)}
            >
                {children}
            </Link>
        );
    }

    return (
        <button
            type="button"
            className={cn(buttonVariants({ variant, size }), className)}
            {...props}
        >
            {children}
        </button>
    );
}
