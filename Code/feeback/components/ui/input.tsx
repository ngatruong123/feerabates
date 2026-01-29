import { cn } from '@/lib/utils';
import { forwardRef, useState, useId } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    error?: string;
    label?: string | React.ReactNode;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Input = React.memo(forwardRef<HTMLInputElement, InputProps>(
    ({ className, error, label, leftIcon, rightIcon, type, autoComplete, name, id, ...props }, ref) => {
        const [showPassword, setShowPassword] = useState(false);
        const isPassword = type === 'password';
        const inputType = isPassword && showPassword ? 'text' : type;

        // Use React's useId for consistent server/client IDs (prevents hydration mismatch)
        const generatedId = useId();
        const inputId = id || `input_${generatedId.replace(/:/g, '_')}`;
        const errorId = `${inputId}_error`;
        const preventAutocomplete = autoComplete === 'off' || autoComplete === 'new-password';
        const inputName = preventAutocomplete && !name
            ? `field_${generatedId.replace(/:/g, '_')}`
            : name;

        return (
            <div className="space-y-2">
                {label && (
                    <label htmlFor={inputId} className="text-sm font-medium text-foreground">
                        {label}
                    </label>
                )}

                <div className="relative">
                    {/* Left Icon */}
                    {leftIcon && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70 z-10" aria-hidden="true">
                            {leftIcon}
                        </div>
                    )}

                    <input
                        ref={ref}
                        id={inputId}
                        type={inputType}
                        name={inputName}
                        autoComplete={autoComplete}
                        aria-invalid={error ? 'true' : 'false'}
                        aria-describedby={error ? errorId : undefined}
                        className={cn(
                            'w-full bg-white/5 border rounded-lg px-4 py-3 text-base',
                            'backdrop-blur-xl',
                            'transition-all duration-200',
                            'focus:outline-none focus:ring-2 focus:ring-lime-400/50 focus:border-lime-400/50',
                            'disabled:opacity-50 disabled:cursor-not-allowed',
                            'placeholder:text-muted',
                            leftIcon && 'pl-10',
                            (rightIcon || isPassword) && 'pr-10',
                            error
                                ? 'border-red-500/50 focus:ring-red-500 focus:border-red-500'
                                : 'border-white/10 hover:border-white/20',
                            className
                        )}
                        {...props}
                    />

                    {/* Password Toggle */}
                    {isPassword && (
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
                            tabIndex={-1}
                        >
                            {showPassword ? (
                                <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                                <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                        </button>
                    )}

                    {/* Right Icon */}
                    {rightIcon && !isPassword && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true">
                            {rightIcon}
                        </div>
                    )}
                </div>

                {error && (
                    <p id={errorId} className="text-sm text-red-400" role="alert">{error}</p>
                )}
            </div>
        );
    }
));

Input.displayName = 'Input';

export { Input };

