'use client';

import { AuthLayout } from '@/components/auth/auth-layout';
import { SignupForm } from '@/components/auth/signup-form';
import { useTranslations } from 'next-intl';

export default function SignupPage() {
    const t = useTranslations('auth.signup');

    return (
        <AuthLayout
            title={t('title')}
            subtitle={t('subtitle')}
        >
            <SignupForm />
        </AuthLayout>
    );
}
