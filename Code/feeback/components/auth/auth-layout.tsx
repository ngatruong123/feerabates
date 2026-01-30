'use client';

import { ReactNode, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { CheckCircle, TrendingUp, Users } from 'lucide-react';
import { BenefitCard } from './benefit-card';

interface AuthLayoutProps {
    children: ReactNode;
    title: string;
    subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
    const t = useTranslations('auth.layout');

    // Memoize benefits data
    const benefits = useMemo(() => [
        { icon: CheckCircle, label: t('benefit1'), color: 'lime' as const },
        { icon: TrendingUp, label: t('benefit2'), color: 'cyan' as const },
        { icon: Users, label: t('benefit3'), color: 'lime' as const },
    ], [t]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-black">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-lime-400/5 via-black to-cyan-400/5 pointer-events-none" />

            {/* Main Container */}
            <div className="relative w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
                {/* Left Side - Form */}
                <div className={cn(
                    "relative p-8 md:p-12 rounded-2xl",
                    "bg-black/95 backdrop-blur-xl",
                    "border border-white/10",
                    "shadow-2xl shadow-lime-400/5"
                )}>
                    {/* FeeRebates Logo */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center shadow-lg shadow-lime-400/50">
                                <span className="text-black font-bold text-xl">F</span>
                            </div>
                            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-lime-400">
                                FeeRebates
                            </span>
                        </div>
                    </div>

                    {/* Title */}
                    <div className="mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold mb-2">{title}</h1>
                        <p className="text-muted">{subtitle}</p>
                    </div>

                    {/* Form Content */}
                    {children}
                </div>

                {/* Right Side - Enhanced Visual */}
                <div className="hidden lg:flex flex-col items-center justify-center text-center space-y-8">
                    {/* Mascot with Glow Effect */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-lime-400/20 to-cyan-400/20 blur-3xl animate-pulse" />
                        <div className={cn(
                            "relative w-64 h-64 rounded-full",
                            "bg-gradient-to-br from-lime-400/10 to-cyan-400/10",
                            "border-2 border-lime-400/20",
                            "flex items-center justify-center",
                            "shadow-xl shadow-lime-400/10"
                        )}>
                            <TrendingUp className="w-32 h-32 text-lime-400" strokeWidth={1.5} />
                        </div>
                    </div>

                    {/* Service Description */}
                    <div className="space-y-4 max-w-md">
                        <h2 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-lime-400 to-cyan-400">
                            {t('serviceTitle')}
                        </h2>
                        <p className="text-xl text-lime-400 font-semibold">
                            {t('serviceSubtitle')}
                        </p>
                        <p className="text-muted text-lg leading-relaxed">
                            {t('serviceDescription')}
                        </p>
                    </div>

                    {/* Benefits Grid */}
                    <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
                        {benefits.map((benefit, index) => (
                            <BenefitCard
                                key={index}
                                icon={benefit.icon}
                                label={benefit.label}
                                color={benefit.color}
                            />
                        ))}
                    </div>

                    {/* Trust Badge */}
                    <div className="flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-lime-400/10 to-cyan-400/10 border border-lime-400/20">
                        <svg className="w-5 h-5 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <span className="text-sm text-lime-400 font-bold tracking-wide">{t('trustBadge')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
