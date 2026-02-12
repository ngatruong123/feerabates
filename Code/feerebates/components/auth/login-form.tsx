'use client';

import { useState, FormEvent, useCallback, useMemo, ChangeEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { Mail, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

// Error key type for type-safe error handling
type ErrorKey = 'emailRequired' | 'invalidEmail' | 'passwordRequired' | 'loginFailed' |
    'networkError' | 'invalidCredentials' | 'emailNotVerified' | 'rateLimited' | '';

export function LoginForm() {
    const t = useTranslations('auth.login');
    const tErrors = useTranslations('errors');
    const router = useRouter();
    const { signin } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(true);
    // Store error KEYS instead of translated strings - this allows real-time translation on locale change
    const [errorKeys, setErrorKeys] = useState<{ email: ErrorKey; password: ErrorKey; general: ErrorKey }>({
        email: '',
        password: '',
        general: ''
    });
    const [isLoading, setIsLoading] = useState(false);

    // Memoize icons to prevent recreation
    const mailIcon = useMemo(() => <Mail className="w-4 h-4" />, []);
    const lockIcon = useMemo(() => <Lock className="w-4 h-4" />, []);

    // Translate error keys at render time - updates when locale changes
    const errors = useMemo(() => ({
        email: errorKeys.email ? tErrors(errorKeys.email) : '',
        password: errorKeys.password ? tErrors(errorKeys.password) : '',
        general: errorKeys.general ? tErrors(errorKeys.general) : '',
    }), [errorKeys, tErrors]);

    const validateEmail = useCallback((email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }, []);

    // Memoize event handlers
    const handleEmailChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        if (errorKeys.general) setErrorKeys(prev => ({ ...prev, general: '' }));
    }, [errorKeys.general]);

    const handlePasswordChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setPassword(e.target.value);
        if (errorKeys.general) setErrorKeys(prev => ({ ...prev, general: '' }));
    }, [errorKeys.general]);

    const handleRememberMeChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setRememberMe(e.target.checked);
    }, []);

    const handleSubmit = useCallback(async (e: FormEvent) => {
        e.preventDefault();

        // Reset errors
        setErrorKeys({ email: '', password: '', general: '' });

        // Validation - store keys, not translated strings
        let hasError = false;
        if (!email) {
            setErrorKeys(prev => ({ ...prev, email: 'emailRequired' }));
            hasError = true;
        } else if (!validateEmail(email)) {
            setErrorKeys(prev => ({ ...prev, email: 'invalidEmail' }));
            hasError = true;
        }

        if (!password) {
            setErrorKeys(prev => ({ ...prev, password: 'passwordRequired' }));
            hasError = true;
        }

        if (hasError) return;

        // Real authentication
        setIsLoading(true);

        try {
            await signin(email, password, rememberMe);
            router.push('/dashboard');
        } catch (error: unknown) {
            let errorKey: ErrorKey = 'loginFailed';

            if (error instanceof Error) {
                // Handle specific error types - map to error keys
                if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                    errorKey = 'networkError';
                } else if (error.message.includes('Invalid login credentials') || error.message.includes('invalid_credentials')) {
                    errorKey = 'invalidCredentials';
                } else if (error.message.includes('Email not confirmed')) {
                    errorKey = 'emailNotVerified';
                } else if (error.message.includes('Too many requests') || error.message.includes('rate_limit')) {
                    errorKey = 'rateLimited';
                }
            }

            setErrorKeys(prev => ({ ...prev, general: errorKey }));
        } finally {
            setIsLoading(false);
        }
    }, [email, password, rememberMe, validateEmail, signin, router]);

    return (
        <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
            {/* General Error */}
            {errors.general && (
                <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                    {errors.general}
                </div>
            )}

            {/* Email */}
            <Input
                type="email"
                label={t('email')}
                placeholder={t('emailPlaceholder')}
                value={email}
                onChange={handleEmailChange}
                error={errors.email}
                leftIcon={mailIcon}
                disabled={isLoading}
                autoComplete="off"
            />

            {/* Password */}
            <Input
                type="password"
                label={t('password')}
                placeholder={t('passwordPlaceholder')}
                value={password}
                onChange={handlePasswordChange}
                error={errors.password}
                leftIcon={lockIcon}
                disabled={isLoading}
                autoComplete="new-password"
            />

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
                <Checkbox
                    label={t('rememberMe')}
                    checked={rememberMe}
                    onChange={handleRememberMeChange}
                    disabled={isLoading}
                />
                <Link
                    href="/forgot-password"
                    className="text-sm text-lime-400 hover:text-lime-300 transition-colors"
                >
                    {t('forgotPassword')}
                </Link>
            </div>

            {/* Submit Button */}
            <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
            >
                {isLoading ? t('loggingIn') : t('submit')}
            </Button>

            {/* Sign Up Link */}
            <div className="text-center text-sm text-muted">
                {t('noAccount')}{' '}
                <Link
                    href="/signup"
                    className="text-lime-400 hover:text-lime-300 font-semibold transition-colors"
                >
                    {t('signupLink')}
                </Link>
            </div>
        </form>
    );
}
