'use client';

import { useState, FormEvent, useCallback, useMemo, ChangeEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { Mail, User, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function SignupForm() {
    const t = useTranslations('auth.signup');
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
    });
    const [errors, setErrors] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
    });
    const [isLoading, setIsLoading] = useState(false);

    // Memoize icons to prevent recreation
    const mailIcon = useMemo(() => <Mail className="w-4 h-4" />, []);
    const userIcon = useMemo(() => <User className="w-4 h-4" />, []);
    const phoneIcon = useMemo(() => <Phone className="w-4 h-4" />, []);

    const validateEmail = useCallback((email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }, []);

    // Memoize updateField function
    const updateField = useCallback((field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }, []);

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

    const handleSubmit = useCallback(async (e: FormEvent) => {
        e.preventDefault();

        // Reset errors
        setErrors({ firstName: '', lastName: '', email: '', phone: '' });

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

        // TODO: Implement actual signup
        setIsLoading(true);
        console.log('Signup attempt:', formData);

        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            alert('Signup functionality will be implemented with Supabase!');
        }, 1000);
    }, [formData, validateEmail]);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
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
                />
                <Input
                    type="text"
                    label={t('lastName')}
                    placeholder={t('lastNamePlaceholder')}
                    value={formData.lastName}
                    onChange={handleLastNameChange}
                    error={errors.lastName}
                    disabled={isLoading}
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
                {isLoading ? 'Loading...' : t('submit')}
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
