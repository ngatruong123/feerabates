'use client';

import { useState, FormEvent, useCallback, useMemo, ChangeEvent } from 'react';
import { AuthLayout } from '@/components/auth/auth-layout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { Mail, ArrowLeft, Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import * as api from '@/lib/api';

export default function ForgotPasswordPage() {
    const t = useTranslations('auth.forgotPassword');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const mailIcon = useMemo(() => <Mail className="w-4 h-4" />, []);

    const validateEmail = useCallback((email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }, []);

    const handleEmailChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        if (error) setError('');
    }, [error]);

    const handleSubmit = useCallback(async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email) {
            setError('Email is required');
            return;
        }

        if (!validateEmail(email)) {
            setError('Invalid email format');
            return;
        }

        setIsLoading(true);

        try {
            const res = await api.forgotPassword(email);
            if (res.error) throw new Error(res.error);
            setIsSuccess(true);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to send reset email';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, [email, validateEmail]);

    if (isSuccess) {
        return (
            <AuthLayout
                title={t('successTitle')}
                subtitle={t('successSubtitle')}
            >
                <div className="space-y-6">
                    <div className="p-6 rounded-xl bg-lime-400/10 border border-lime-400/20 text-center">
                        <div className="w-16 h-16 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto mb-4">
                            <Check className="w-8 h-8 text-lime-400" />
                        </div>
                        <p className="text-lime-400 font-medium">{t('emailSent')}</p>
                        <p className="text-sm text-muted mt-2">{email}</p>
                    </div>

                    <p className="text-sm text-muted text-center">
                        {t('checkSpam')}
                    </p>

                    <Link
                        href="/login"
                        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-white/20 hover:bg-white/5 transition-colors font-semibold"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        {t('backToLogin')}
                    </Link>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title={t('title')}
            subtitle={t('subtitle')}
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Error */}
                {error && (
                    <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                        {error}
                    </div>
                )}

                {/* Email */}
                <Input
                    type="email"
                    label={t('email')}
                    placeholder={t('emailPlaceholder')}
                    value={email}
                    onChange={handleEmailChange}
                    leftIcon={mailIcon}
                    disabled={isLoading}
                />

                {/* Submit Button */}
                <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                >
                    {isLoading ? t('sending') : t('submit')}
                </Button>

                {/* Back to Login */}
                <Link
                    href="/login"
                    className="flex items-center justify-center gap-2 text-sm text-muted hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    {t('backToLogin')}
                </Link>
            </form>
        </AuthLayout>
    );
}
