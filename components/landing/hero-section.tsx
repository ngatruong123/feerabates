'use client';

import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

// Lazy load calculator - heavy component with slider, animations, exchange logos
// Using ssr: false since it requires client-side interactivity
const InteractiveCalculator = dynamic(
    () => import('@/components/landing/interactive-calculator').then(mod => ({ default: mod.InteractiveCalculator })),
    {
        ssr: false,
        loading: () => (
            <div className="p-6 sm:p-8 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm animate-pulse">
                <div className="space-y-6">
                    <div className="text-center space-y-3">
                        <div className="w-16 h-16 rounded-2xl bg-white/10 mx-auto" />
                        <div className="h-8 bg-white/10 rounded w-3/4 mx-auto" />
                        <div className="h-4 bg-white/10 rounded w-1/2 mx-auto" />
                    </div>
                    <div className="h-12 bg-white/10 rounded-lg" />
                    <div className="grid grid-cols-4 gap-2">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="h-14 bg-white/10 rounded-lg" />
                        ))}
                    </div>
                    <div className="h-24 bg-white/10 rounded-lg" />
                </div>
            </div>
        )
    }
);

export function HeroSection() {
    const t = useTranslations('hero');

    return (
        <section className="relative min-h-screen flex items-center overflow-hidden py-20 from-transparent via-purple-400/5 to-transparent">
            {/* Background gradient */}
            <div className="absolute inset-0 from-cyan-500/10 via-background to-background" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,oklch(65%_0.18_210/0.1),transparent_50%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,oklch(65%_0.20_155/0.08),transparent_50%)]" />

            {/* Background Text - Top left watermark */}
            <div className="absolute top-20 left-6 sm:left-10 lg:left-16 pointer-events-none select-none z-0">
                <div className="flex flex-col leading-[0.85]">
                    <span className="text-[8vw] font-black text-lime-400 opacity-[0.04] tracking-[0.2em]">
                        TRADING
                    </span>
                    <span className="text-[8vw] font-black text-cyan-400 opacity-[0.05] tracking-[0.3em]">
                        HEIST
                    </span>
                </div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="grid lg:grid-cols-2 gap-12 items-center">

                    {/* Left: Value Prop */}
                    <div className="space-y-6">
                        {/* Badge - Instant render (no animation delay) */}
                        <div>
                            <Badge variant="success" className="text-sm px-4 py-2 inline-flex items-center gap-1.5">
                                <CheckCircle className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                                <span>{t('badge')}</span>
                            </Badge>
                        </div>

                        {/* Heading - Instant render */}
                        <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                            {t('headline1')}{' '}
                            <span className="text-gradient">{t('headline2')}</span> {t('headline3')}
                        </h1>

                        {/* Description - Instant render */}
                        <p className="text-xl text-muted max-w-xl leading-relaxed">
                            {t('description1')}{' '}
                            <strong className="text-foreground">{t('description2')}</strong>,{' '}
                            <strong className="text-foreground">{t('description3')}</strong>, and{' '}
                            <strong className="text-foreground">{t('description4')}</strong>.
                        </p>

                        {/* CTA Buttons - Animation deferred to reduce TBT */}
                        <div className="flex flex-row flex-wrap gap-4 justify-center sm:justify-start relative">
                            <Button size="lg" href="/signup" className="btn-neon-gradient relative z-10">
                                {t('cta1')}
                            </Button>
                            <Button size="lg" variant="secondary" href="/exchanges" className="relative z-10">
                                {t('cta2')}
                            </Button>
                        </div>

                        {/* Trust Indicators */}
                        <div className="flex flex-wrap gap-6 text-sm text-muted pt-4">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                                <span>{t('trust1')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                                <span>{t('trust2')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                                <span>{t('trust3')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Interactive Calculator */}
                    <div>
                        <InteractiveCalculator />
                    </div>

                </div>

                {/* Trust Badges - Phase 2 Addition */}
                <div className="mt-16 pt-8 border-t border-white/10">
                    {/* <TrustBadges /> */}
                </div>
            </div>
        </section>
    );
}
