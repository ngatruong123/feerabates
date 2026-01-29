'use client';

import { useState, FormEvent, useCallback, useMemo, ChangeEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { Mail, User, Phone, Lock, Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

type Step = 'info' | 'password';

export function SignupForm() {
    const t = useTranslations('auth.signup');
    const tErrors = useTranslations('errors');
    const router = useRouter();
    const { signup } = useAuth();

    const [step, setStep] = useState<Step>('info');
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        general: ''
    });
    const [isLoading, setIsLoading] = useState(false);

    // Memoize icons to prevent recreation
    const mailIcon = useMemo(() => <Mail className="w-4 h-4" />, []);
    const userIcon = useMemo(() => <User className="w-4 h-4" />, []);
    const phoneIcon = useMemo(() => <Phone className="w-4 h-4" />, []);
    const lockIcon = useMemo(() => <Lock className="w-4 h-4" />, []);

    const validateEmail = useCallback((email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }, []);

    // Memoize updateField function
    const updateField = useCallback((field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors.general) setErrors(prev => ({ ...prev, general: '' }));
    }, [errors.general]);

    // Memoized event handlers
    const handleFirstNameChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        updateField('firstName', e.target.value);
    }, [updateField]);

    const handleLastNameChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        updateField('lastName', e.target.value);
    }, [updateField]);

    const handleEmailChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        updateField('email', e.target.value);
    }, [updateField]);

    const handlePhoneChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        updateField('phone', e.target.value);
    }, [updateField]);

    const handlePasswordChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        updateField('password', e.target.value);
    }, [updateField]);

    const handleConfirmPasswordChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        updateField('confirmPassword', e.target.value);
    }, [updateField]);

    const handleInfoSubmit = useCallback(async (e: FormEvent) => {
        e.preventDefault();

        // Reset errors
        setErrors(prev => ({ ...prev, firstName: '', lastName: '', email: '', phone: '', general: '' }));

        // Validation
        let hasError = false;

        if (!formData.firstName) {
            setErrors(prev => ({ ...prev, firstName: 'First name is required' }));
            hasError = true;
        }

        if (!formData.lastName) {
            setErrors(prev => ({ ...prev, lastName: 'Last name is required' }));
            hasError = true;
        }

        if (!formData.email) {
            setErrors(prev => ({ ...prev, email: 'Email is required' }));
            hasError = true;
        } else if (!validateEmail(formData.email)) {
            setErrors(prev => ({ ...prev, email: 'Invalid email format' }));
            hasError = true;
        }

        if (hasError) return;

        // Move to password step
        setStep('password');
    }, [formData, validateEmail]);

    const handlePasswordSubmit = useCallback(async (e: FormEvent) => {
        e.preventDefault();

        // Reset errors
        setErrors(prev => ({ ...prev, password: '', confirmPassword: '', general: '' }));

        // Validation
        let hasError = false;

        if (!formData.password) {
            setErrors(prev => ({ ...prev, password: 'Password is required' }));
            hasError = true;
        } else if (formData.password.length < 8) {
            setErrors(prev => ({ ...prev, password: 'Password must be at least 8 characters' }));
            hasError = true;
        }

        if (formData.password !== formData.confirmPassword) {
            setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
            hasError = true;
        }

        if (hasError) return;

        // Real signup
        setIsLoading(true);

        try {
            await signup(formData.firstName, formData.lastName, formData.email, formData.password, formData.phone || undefined);
            router.push('/dashboard');
        } catch (error: unknown) {
            let message = tErrors('signupFailed');

            if (error instanceof Error) {
                // Handle specific error types
                if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                    message = tErrors('networkError');
                } else if (error.message.includes('already registered') || error.message.includes('already exists') || error.message.includes('duplicate')) {
                    message = tErrors('emailExists');
                } else if (error.message.includes('invalid email') || error.message.includes('Invalid email')) {
                    message = tErrors('invalidEmail');
                } else if (error.message.includes('password') && error.message.includes('weak')) {
                    message = tErrors('weakPassword');
                } else if (error.message.includes('Too many requests') || error.message.includes('rate_limit')) {
                    message = tErrors('rateLimited');
                } else if (error.message) {
                    message = error.message;
                }
            }

            setErrors(prev => ({ ...prev, general: message }));
        } finally {
            setIsLoading(false);
        }
    }, [formData, signup, router, tErrors]);

    // Step 1: User Info
    if (step === 'info') {
        return (
            <form onSubmit={handleInfoSubmit} className="space-y-6" autoComplete="off">
                {/* General Error */}
                {errors.general && (
                    <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                        {errors.general}
                    </div>
                )}

                {/* Name Fields - Side by Side */}
                <div className="grid grid-cols-2 gap-4">
                    <Input
                        type="text"
                        label={t('firstName')}
                        placeholder={t('firstNamePlaceholder')}
                        value={formData.firstName}
                        onChange={handleFirstNameChange}
                        error={errors.firstName}
                        leftIcon={userIcon}
                        disabled={isLoading}
                        autoComplete="off"
                    />
                    <Input
                        type="text"
                        label={t('lastName')}
                        placeholder={t('lastNamePlaceholder')}
                        value={formData.lastName}
                        onChange={handleLastNameChange}
                        error={errors.lastName}
                        disabled={isLoading}
                        autoComplete="off"
                    />
                </div>

                {/* Email */}
                <Input
                    type="email"
                    label={t('email')}
                    placeholder={t('emailPlaceholder')}
                    value={formData.email}
                    onChange={handleEmailChange}
                    error={errors.email}
                    leftIcon={mailIcon}
                    disabled={isLoading}
                    autoComplete="off"
                />

                {/* Email Warning */}
                <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-400/10 border border-yellow-400/20">
                    <svg className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <p className="text-sm text-yellow-400">
                        {t('emailWarning')}
                    </p>
                </div>

                {/* Phone (Optional) */}
                <div>
                    <Input
                        type="tel"
                        label={
                            <span>
                                {t('phone')} <span className="text-muted text-xs ml-1">{t('phoneOptional')}</span>
                            </span>
                        }
                        placeholder={t('phonePlaceholder')}
                        value={formData.phone}
                        onChange={handlePhoneChange}
                        error={errors.phone}
                        leftIcon={phoneIcon}
                        disabled={isLoading}
                    />
                </div>

                {/* Submit Button */}
                <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                >
                    Continue
                </Button>

                {/* Login Link */}
                <div className="text-center text-sm text-muted">
                    {t('hasAccount')}{' '}
                    <Link
                        href="/login"
                        className="text-lime-400 hover:text-lime-300 font-semibold transition-colors"
                    >
                        {t('loginLink')}
                    </Link>
                </div>
            </form>
        );
    }

    // Step 2: Password
    return (
        <form onSubmit={handlePasswordSubmit} className="space-y-6" autoComplete="off">
            {/* Step Indicator */}
            <div className="flex items-center gap-2 text-sm text-muted mb-4">
                <div className="flex items-center gap-1 text-lime-400">
                    <Check className="w-4 h-4" />
                    <span>{formData.email}</span>
                </div>
                <button
                    type="button"
                    onClick={() => setStep('info')}
                    className="text-lime-400 hover:text-lime-300 ml-2"
                >
                    Change
                </button>
            </div>

            {/* General Error */}
            {errors.general && (
                <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                    {errors.general}
                </div>
            )}

            {/* Password */}
            <Input
                type="password"
                label="Password"
                placeholder="Enter password (min 8 characters)"
                value={formData.password}
                onChange={handlePasswordChange}
                error={errors.password}
                leftIcon={lockIcon}
                disabled={isLoading}
                autoComplete="new-password"
            />

            {/* Confirm Password */}
            <Input
                type="password"
                label="Confirm Password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleConfirmPasswordChange}
                error={errors.confirmPassword}
                leftIcon={lockIcon}
                disabled={isLoading}
                autoComplete="new-password"
            />

            {/* Password Requirements */}
            <div className="text-xs text-muted space-y-1">
                <p className={formData.password.length >= 8 ? 'text-lime-400' : ''}>
                    {formData.password.length >= 8 ? '✓' : '○'} At least 8 characters
                </p>
            </div>

            {/* Submit Button */}
            <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
            >
                {isLoading ? 'Creating account...' : t('submit')}
            </Button>

            {/* Back Button */}
            <button
                type="button"
                onClick={() => setStep('info')}
                className="w-full text-center text-sm text-muted hover:text-white transition-colors"
            >
                ← Back to info
            </button>
        </form>
    );
}
