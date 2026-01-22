import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';
import React from 'react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label?: string;
}

export const Checkbox = React.memo(forwardRef<HTMLInputElement, CheckboxProps>(
    ({ className, label, ...props }, ref) => {
        return (
            <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative">
                    <input
                        ref={ref}
                        type="checkbox"
                        className={cn(
                            'peer w-5 h-5 rounded cursor-pointer',
                            'bg-white/5 border-2 border-white/20',
                            'transition-all duration-200',
                            'checked:bg-lime-400 checked:border-lime-400',
                            'hover:border-white/30',
                            'focus:outline-none focus:ring-2 focus:ring-lime-400/50',
                            'appearance-none',
                            className
                        )}
                        {...props}
                    />
                    {/* Checkmark */}
                    <svg
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 text-black pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={4}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>

                {label && (
                    <span className="text-sm text-foreground group-hover:text-lime-400 transition-colors">
                        {label}
                    </span>
                )}
            </label>
        );
    }
));

Checkbox.displayName = 'Checkbox';
