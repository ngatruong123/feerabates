'use client';

import { useState, FormEvent, useCallback, useMemo, ChangeEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { Mail, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function LoginForm() {
    const t = useTranslations('auth.login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [errors, setErrors] = useState({ email: '', password: '' });
    const [isLoading, setIsLoading] = useState(false);

    // Memoize icons to prevent recreation
    const mailIcon = useMemo(() => <Mail className="w-4 h-4" />, []);
    const lockIcon = useMemo(() => <Lock className="w-4 h-4" />, []);

    const validateEmail = useCallback((email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }, []);

    // Memoize event handlers
    const handleEmailChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
    }, []);

    const handlePasswordChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setPassword(e.target.value);
    }, []);

    const handleRememberMeChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setRememberMe(e.target.checked);
    }, []);

    const handleSubmit = useCallback(async (e: FormEvent) => {
        e.preventDefault();

        // Reset errors
        setErrors({ email: '', password: '' });

        // Validation
        let hasError = false;
        if (!email) {
            setErrors(prev => ({ ...prev, email: 'Email is required' }));
            hasError = true;
        } else if (!validateEmail(email)) {
            setErrors(prev => ({ ...prev, email: 'Invalid email format' }));
            hasError = true;
        }

        if (!password) {
            setErrors(prev => ({ ...prev, password: 'Password is required' }));
            hasError = true;
        }

        if (hasError) return;

        // TODO: Implement actual authentication
        setIsLoading(true);
        console.log('Login attempt:', { email, password, rememberMe });

        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            alert('Login functionality will be implemented with Supabase!');
        }, 1000);
    }, [email, password, rememberMe, validateEmail]);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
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
                {isLoading ? 'Loading...' : t('submit')}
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
