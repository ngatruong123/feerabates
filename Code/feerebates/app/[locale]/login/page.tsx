'use client';

import { AuthLayout } from '@/components/auth/auth-layout';
import { LoginForm } from '@/components/auth/login-form';
import { useTranslations } from 'next-intl';

export default function LoginPage() {
    const t = useTranslations('auth.login');

    return (
        <AuthLayout
            title={t('title')}
            subtitle={t('subtitle')}
        >
            <LoginForm />
        </AuthLayout>
    );
}
