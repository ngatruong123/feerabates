'use client';

import { useDeferredValue } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
// import { TrustBadges } from '@/components/ui/trust-badges'; // TODO: Fix import issue
import { InteractiveCalculator } from '@/components/landing/interactive-calculator';
import { CheckCircle } from 'lucide-react';
import { motion } from '@/lib/motion';
import { useTranslations } from 'next-intl';

export function HeroSection() {
    const t = useTranslations('hero');

    return (
        <section className="relative min-h-screen flex items-center overflow-hidden py-20 from-transparent via-purple-400/5 to-transparent">
            {/* Background gradient */}
            <div className="absolute inset-0 from-cyan-500/10 via-background to-background" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,oklch(65%_0.18_210/0.1),transparent_50%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,oklch(65%_0.20_155/0.08),transparent_50%)]" />

            {/* Large Background "FEEBACK" Text - Properly Contained */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute right-2/4 top-32 text-[100px] lg:text-[160px] font-bold text-lime-400 opacity-[0.03] select-none leading-none whitespace-nowrap">
                    FEEBACK
                </div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="grid lg:grid-cols-2 gap-12 items-center">

                    {/* Left: Value Prop */}
                    <div className="space-y-6">
                        {/* Badge - Instant render (no animation delay) */}
                        <div>
                            <Badge variant="success" className="text-sm px-4 py-2 inline-flex items-center gap-1.5">
                                <CheckCircle className="w-4 h-4" strokeWidth={2.5} />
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

                        {/* CTA Buttons with Breathing Glow */}
                        <div className="flex flex-row flex-wrap gap-4 justify-center sm:justify-start">
                            <motion.div
                                animate={{
                                    boxShadow: [
                                        '0 0 20px rgba(163, 255, 0, 0.3)',
                                        '0 0 40px rgba(163, 255, 0, 0.5)',
                                        '0 0 20px rgba(163, 255, 0, 0.3)'
                                    ]
                                }}
                                transition={{
                                    duration: 4,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                                className="absolute -inset-4 rounded-2xl pointer-events-none"
                            />

                            <Button size="lg" href="/demo" className="btn-neon-gradient relative z-10">
                                {t('cta1')}
                            </Button>
                            <Button size="lg" variant="secondary" href="/exchanges" className="relative z-10">
                                {t('cta2')}
                            </Button>
                        </div>

                        {/* Trust Indicators */}
                        <div className="flex flex-wrap gap-6 text-sm text-muted pt-4">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-400" />
                                <span>{t('trust1')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-400" />
                                <span>{t('trust2')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-400" />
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
