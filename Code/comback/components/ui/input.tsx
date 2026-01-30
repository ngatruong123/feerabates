import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, error, ...props }, ref) => {
        return (
            <div className="space-y-1">
                <input
                    ref={ref}
                    className={cn(
                        'w-full bg-white/5 border rounded-lg px-4 py-3 text-base',
                        'transition-colors duration-200',
                        'focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500',
                        'disabled:opacity-50 disabled:cursor-not-allowed',
                        'placeholder:text-muted',
                        error
                            ? 'border-red-500/50 focus:ring-red-500 focus:border-red-500'
                            : 'border-white/10 hover:border-white/20',
                        className
                    )}
                    {...props}
                />
                {error && (
                    <p className="text-sm text-red-400">{error}</p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export { Input };
