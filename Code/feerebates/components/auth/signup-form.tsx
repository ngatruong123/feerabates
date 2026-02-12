'use client';

import { useState, FormEvent, useCallback, useMemo, ChangeEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { Mail, User, Phone, Lock, Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import * as api from '@/lib/api';

type Step = 'info' | 'password';

// Error key type for type-safe error handling
type ErrorKey = 'emailRequired' | 'invalidEmail' | 'emailExists' | 'firstNameRequired' |
    'lastNameRequired' | 'passwordRequired' | 'passwordTooShort' | 'passwordMismatch' |
    'signupFailed' | 'networkError' | 'weakPassword' | 'rateLimited' | 'sessionExpired' | '';

interface Step1Data {
    session_id: string;
    temp_data: {
        first_name: string;
        last_name: string;
        email: string;
        phone_number?: string;
        referrer_id?: string;
    };
}

export function SignupForm() {
    const t = useTranslations('auth.signup');
    const tErrors = useTranslations('errors');
    const router = useRouter();
    const { signupWithSession } = useAuth();
    const [step1Data, setStep1Data] = useState<Step1Data | null>(null);

    const [step, setStep] = useState<Step>('info');
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    // Store error KEYS instead of translated strings
    const [errorKeys, setErrorKeys] = useState<{
        firstName: ErrorKey;
        lastName: ErrorKey;
        email: ErrorKey;
        phone: ErrorKey;
        password: ErrorKey;
        confirmPassword: ErrorKey;
        general: ErrorKey;
    }>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        general: ''
    });
    const [isLoading, setIsLoading] = useState(false);

    // Translate error keys at render time - updates when locale changes
    const errors = useMemo(() => ({
        firstName: errorKeys.firstName ? tErrors(errorKeys.firstName) : '',
        lastName: errorKeys.lastName ? tErrors(errorKeys.lastName) : '',
        email: errorKeys.email ? tErrors(errorKeys.email) : '',
        phone: errorKeys.phone ? tErrors(errorKeys.phone) : '',
        password: errorKeys.password ? tErrors(errorKeys.password) : '',
        confirmPassword: errorKeys.confirmPassword ? tErrors(errorKeys.confirmPassword) : '',
        general: errorKeys.general ? tErrors(errorKeys.general) : '',
    }), [errorKeys, tErrors]);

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
        if (errorKeys.general) setErrorKeys(prev => ({ ...prev, general: '' }));
    }, [errorKeys.general]);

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
        setErrorKeys(prev => ({ ...prev, firstName: '', lastName: '', email: '', phone: '', general: '' }));

        // Validation - store keys, not translated strings
        let hasError = false;

        if (!formData.firstName) {
            setErrorKeys(prev => ({ ...prev, firstName: 'firstNameRequired' }));
            hasError = true;
        }

        if (!formData.lastName) {
            setErrorKeys(prev => ({ ...prev, lastName: 'lastNameRequired' }));
            hasError = true;
        }

        if (!formData.email) {
            setErrorKeys(prev => ({ ...prev, email: 'emailRequired' }));
            hasError = true;
        } else if (!validateEmail(formData.email)) {
            setErrorKeys(prev => ({ ...prev, email: 'invalidEmail' }));
            hasError = true;
        }

        if (hasError) return;

        // Call API Step 1 to validate email doesn't exist
        setIsLoading(true);
        try {
            const result = await api.signupStep1({
                first_name: formData.firstName,
                last_name: formData.lastName,
                email: formData.email,
                phone_number: formData.phone || undefined
            });

            if (result.error) {
                // Handle specific error messages
                if (result.error.includes('already registered') || result.error.includes('Email already')) {
                    setErrorKeys(prev => ({ ...prev, email: 'emailExists' }));
                } else {
                    setErrorKeys(prev => ({ ...prev, general: 'signupFailed' }));
                }
                return;
            }

            // Store step1 data for step2
            setStep1Data(result);
            setStep('password');
        } catch (error: unknown) {
            let errorKey: ErrorKey = 'signupFailed';
            if (error instanceof Error) {
                if (error.message.includes('Failed to fetch')) {
                    errorKey = 'networkError';
                }
            }
            setErrorKeys(prev => ({ ...prev, general: errorKey }));
        } finally {
            setIsLoading(false);
        }
    }, [formData, validateEmail]);

    const handlePasswordSubmit = useCallback(async (e: FormEvent) => {
        e.preventDefault();

        // Reset errors
        setErrorKeys(prev => ({ ...prev, password: '', confirmPassword: '', general: '' }));

        // Validation - store keys, not translated strings
        let hasError = false;

        if (!formData.password) {
            setErrorKeys(prev => ({ ...prev, password: 'passwordRequired' }));
            hasError = true;
        } else if (formData.password.length < 8) {
            setErrorKeys(prev => ({ ...prev, password: 'passwordTooShort' }));
            hasError = true;
        }

        if (formData.password !== formData.confirmPassword) {
            setErrorKeys(prev => ({ ...prev, confirmPassword: 'passwordMismatch' }));
            hasError = true;
        }

        if (hasError) return;

        // Verify step1Data exists (should have been set by handleInfoSubmit)
        if (!step1Data?.session_id) {
            setErrorKeys(prev => ({ ...prev, general: 'sessionExpired' }));
            setStep('info');
            return;
        }

        // Real signup - use signupWithSession to avoid duplicate signupStep1 call
        setIsLoading(true);

        try {
            await signupWithSession(
                step1Data.session_id,
                formData.firstName,
                formData.lastName,
                formData.email,
                formData.password,
                formData.phone || undefined,
                step1Data.temp_data.referrer_id
            );
            router.push('/dashboard');
        } catch (error: unknown) {
            let errorKey: ErrorKey = 'signupFailed';

            if (error instanceof Error) {
                // Handle specific error types - map to error keys
                if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                    errorKey = 'networkError';
                } else if (error.message.includes('already registered') || error.message.includes('already exists') || error.message.includes('duplicate')) {
                    errorKey = 'emailExists';
                } else if (error.message.includes('invalid email') || error.message.includes('Invalid email')) {
                    errorKey = 'invalidEmail';
                } else if (error.message.includes('password') && error.message.includes('weak')) {
                    errorKey = 'weakPassword';
                } else if (error.message.includes('Too many requests') || error.message.includes('rate_limit')) {
                    errorKey = 'rateLimited';
                }
            }

            setErrorKeys(prev => ({ ...prev, general: errorKey }));
        } finally {
            setIsLoading(false);
        }
    }, [formData, step1Data, signupWithSession, router]);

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
                    {t('submit')}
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
                    {t('change')}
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
                label={t('password')}
                placeholder={t('passwordPlaceholder')}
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
                label={t('confirmPassword')}
                placeholder={t('confirmPasswordPlaceholder')}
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
                    {formData.password.length >= 8 ? '✓' : '○'} {t('passwordHint')}
                </p>
            </div>

            {/* Submit Button */}
            <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
            >
                {isLoading ? t('creatingAccount') : t('submit')}
            </Button>

            {/* Back Button */}
            <button
                type="button"
                onClick={() => setStep('info')}
                className="w-full text-center text-sm text-muted hover:text-white transition-colors"
            >
                {t('backToInfo')}
            </button>
        </form>
    );
}
