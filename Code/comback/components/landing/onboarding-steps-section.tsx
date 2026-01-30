'use client';

import { useState, useEffect } from 'react';
import { FadeIn } from '@/components/ui/animations';
import { GlassCard } from '@/components/ui/glass-card';
import { SectionTag } from '@/components/ui/section-tag';
import { Button } from '@/components/ui/button';
import { motion } from '@/lib/motion';
import { ArrowRight, UserPlus, Link2, TrendingUp, Gift } from 'lucide-react';
import { useTranslations } from 'next-intl';

const STEPS = [
    {
        icon: UserPlus,
        number: '01',
        title: 'Create Account',
        description: 'Sign up with FeeBack and connect your exchange accounts through our secure referral links or transfer existing accounts.',
        gradient: 'from-cyan-400 to-blue-500'
    },
    {
        icon: Link2,
        number: '02',
        title: 'Link Your UID',
        description: 'Connect your exchange User ID (UID) to our platform. Your trading activity will be automatically tracked for rebates.',
        gradient: 'from-lime-400 to-green-500'
    },
    {
        icon: TrendingUp,
        number: '03',
        title: 'Trade & Receive Rebates',
        description: 'Start trading normally on your exchanges. Rebates are calculated automatically and paid out within 24 hours.',
        gradient: 'from-purple-400 to-pink-500'
    }
];

export function OnboardingStepsSection() {
    const t = useTranslations('landing.onboarding');

    const STEPS = [
        {
            icon: UserPlus,
            number: '01',
            title: t('step1Title'),
            description: t('step1Desc'),
            gradient: 'from-cyan-400 to-blue-500'
        },
        {
            icon: Link2,
            number: '02',
            title: t('step2Title'),
            description: t('step2Desc'),
            gradient: 'from-lime-400 to-green-500'
        },
        {
            icon: TrendingUp,
            number: '03',
            title: t('step3Title'),
            description: t('step3Desc'),
            gradient: 'from-purple-400 to-pink-500'
        }
    ];

    const [timeLeft, setTimeLeft] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0
    });

    useEffect(() => {
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + 7); // 7 days from now

        const interval = setInterval(() => {
            const now = new Date().getTime();
            const distance = targetDate.getTime() - now;

            setTimeLeft({
                days: Math.floor(distance / (1000 * 60 * 60 * 24)),
                hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((distance % (1000 * 60)) / 1000)
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <section className="relative py-28 overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-lime-400/5 to-transparent" />
            <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

            <div className="container mx-auto px-4 relative z-10">
                {/* Header */}
                <FadeIn className="text-center mb-16">
                    <SectionTag variant="lime" className="mb-6">
                        {t('tag')}
                    </SectionTag>
                    <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
                        {t('title')} <span className="text-gradient">{t('titleHighlight')}</span>
                    </h2>
                    <p className="text-xl text-muted max-w-3xl mx-auto">
                        {t('subtitle')}
                    </p>
                </FadeIn>

                {/* Steps Grid */}
                <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto mb-12">
                    {STEPS.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.15 }}
                                className="relative"
                            >
                                {/* Connection Line (Desktop) */}
                                {/* {index < STEPS.length - 1 && (
                                    <div className="hidden lg:block absolute top-20 left-full w-8 h-0.5 bg-gradient-to-r from-lime-400/50 to-transparent -translate-x-4" />
                                )} */}

                                <GlassCard className="p-8 text-center relative group hover:border-lime-400/40 transition-all h-full">
                                    {/* Large Neon Number */}
                                    <div className="absolute -top-6 -right-4 lg:-right-6 w-20 h-20 rounded-2xl border-2 border-white/20 bg-white/5 shadow-2xl shadow-white/10">
                                        <div className="w-full h-full rounded-2xl flex items-center justify-center">
                                            <span className="text-4xl font-black text-white">
                                                {step.number}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Icon */}
                                    <div className={`w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${step.gradient} p-0.5`}>
                                        <div className="w-full h-full rounded-2xl bg-background flex items-center justify-center group-hover:bg-transparent transition-all">
                                            <Icon className="w-8 h-8 text-white group-hover:text-white transition-colors" />
                                        </div>
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-2xl font-bold mb-4">{step.title}</h3>

                                    {/* Description */}
                                    <p className="text-muted leading-relaxed">{step.description}</p>
                                </GlassCard>

                                {/* Mobile Arrow */}
                                {/* {index < STEPS.length - 1 && (
                                    <div className="lg:hidden flex justify-center my-6">
                                        <div className="w-12 h-12 rounded-full bg-lime-400/10 flex items-center justify-center">
                                            <ArrowRight className="w-6 h-6 text-lime-400 rotate-90" />
                                        </div>
                                    </div>
                                )} */}
                            </motion.div>
                        );
                    })}
                </div>

                {/* Promotional Banner with Countdown */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="max-w-4xl mx-auto"
                >
                    <GlassCard className="p-8 border-lime-400/30 bg-gradient-to-r from-lime-400/10 via-transparent to-cyan-400/10">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            {/* Left: Gift Icon & Text */}
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-lime-400 to-green-500 flex items-center justify-center flex-shrink-0">
                                    <Gift className="w-8 h-8 text-black" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold mb-1">{t('promoTitle')}</h3>
                                    <p className="text-muted">{t('promoSubtitle')}</p>
                                </div>
                            </div>

                            {/* Right: Countdown Timer */}
                            <div className="flex items-center gap-3">
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-gradient">{timeLeft.days.toString().padStart(2, '0')}</div>
                                    <div className="text-xs text-muted uppercase tracking-wider">{t('days')}</div>
                                </div>
                                <div className="text-2xl text-muted">:</div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-gradient">{timeLeft.hours.toString().padStart(2, '0')}</div>
                                    <div className="text-xs text-muted uppercase tracking-wider">{t('hours')}</div>
                                </div>
                                <div className="text-2xl text-muted">:</div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-gradient">{timeLeft.minutes.toString().padStart(2, '0')}</div>
                                    <div className="text-xs text-muted uppercase tracking-wider">{t('mins')}</div>
                                </div>
                                <div className="text-2xl text-muted">:</div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-gradient">{timeLeft.seconds.toString().padStart(2, '0')}</div>
                                    <div className="text-xs text-muted uppercase tracking-wider">{t('secs')}</div>
                                </div>
                            </div>
                        </div>

                        {/* CTA Button */}
                        <div className="text-center mt-6">
                            <Button size="lg" className="btn-neon-gradient group">
                                <Gift className="w-5 h-5 mr-2" />
                                {t('promoCta')}
                                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    </GlassCard>
                </motion.div>

                {/* Bottom Note */}
                <p className="text-center text-sm text-muted mt-8">
                    {t('note')}
                </p>
            </div>
        </section>
    );
}
