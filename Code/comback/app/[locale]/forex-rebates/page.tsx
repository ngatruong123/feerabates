'use client';

import { useMemo } from 'react';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Shield, Zap } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

export default function ForexRebatesPage() {
    const t = useTranslations('forexRebates');

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-24 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent overflow-hidden">
                {/* Background Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                    <span className="text-[120px] lg:text-[200px] font-black tracking-tighter">
                        FOREX
                    </span>
                </div>

                <div className="relative container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center space-y-6">
                        <SectionTag>{t('tag')}</SectionTag>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                            {t('title')}{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                {t('titleHighlight')}
                            </span>
                        </h1>

                        <p className="text-xl sm:text-2xl text-muted leading-relaxed max-w-3xl mx-auto">
                            {t('subtitle')}
                        </p>

                        {/* Coming Soon Badge */}
                        <Badge className="bg-purple-400/20 text-purple-400 border-purple-400/30 text-lg px-6 py-2">
                            {t('launchingBadge')}
                        </Badge>
                    </div>
                </div>
            </section>

            {/* Quick Stats (Projected) */}
            <section className="py-12">
                <div className="container mx-auto px-4">
                    <div className="grid sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
                        <GlassCard className="p-6 text-center">
                            <TrendingUp className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
                            <div className="text-3xl font-bold mb-1">2+</div>
                            <div className="text-sm text-muted">{t('statForexBrokers')}</div>
                            <div className="text-xs text-muted mt-1">{t('statComingSoon')}</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center border-lime-400/20">
                            <div className="w-10 h-10 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto mb-3">
                                <span className="text-xl font-bold text-lime-400">%</span>
                            </div>
                            <div className="text-3xl font-bold text-lime-400 mb-1">40%</div>
                            <div className="text-sm text-muted">{t('statMaxRebate')}</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Shield className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                            <div className="text-3xl font-bold mb-1">100%</div>
                            <div className="text-sm text-muted">{t('statRegulatedBrokers')}</div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Coming Soon Brokers */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-4xl font-bold mb-4">
                                {t('brokersTitle')}
                            </h2>
                            <p className="text-lg text-muted">
                                {t('brokersSubtitle')}
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-6">
                            {/* Exness - Placeholder */}
                            <GlassCard className="p-8 opacity-60">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold">Exness</h3>
                                        <p className="text-sm text-muted">Global forex leader</p>
                                    </div>
                                    <Badge className="bg-purple-400/20 text-purple-400 border-purple-400/30">
                                        {t('comingSoonBadge')}
                                    </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mt-6">
                                    <div className="text-center p-3 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">{t('rebateLabel')}</div>
                                        <div className="text-xl font-bold">40%</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">{t('regulationLabel')}</div>
                                        <div className="text-sm font-semibold">FCA, CySEC</div>
                                    </div>
                                </div>
                            </GlassCard>

                            {/* XM - Placeholder */}
                            <GlassCard className="p-8 opacity-60">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold">XM</h3>
                                        <p className="text-sm text-muted">Trusted forex broker</p>
                                    </div>
                                    <Badge className="bg-purple-400/20 text-purple-400 border-purple-400/30">
                                        {t('comingSoonBadge')}
                                    </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mt-6">
                                    <div className="text-center p-3 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">{t('rebateLabel')}</div>
                                        <div className="text-xl font-bold">35%</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">{t('regulationLabel')}</div>
                                        <div className="text-sm font-semibold">ASIC, CySEC</div>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    </div>
                </div>
            </section>

            {/* What is Forex Rebate */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>{t('educationTag')}</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                {t('educationTitle')}{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    {t('educationTitleHighlight')}
                                </span>
                            </h2>
                        </div>

                        <GlassCard className="p-8 space-y-6">
                            <p className="text-lg leading-relaxed">
                                {t('educationPara')}
                            </p>

                            <div className="pt-6 border-t border-white/10">
                                <h3 className="text-xl font-bold mb-4">{t('howItWorksTitle')}</h3>
                                <div className="space-y-4">
                                    {[
                                        { title: t('step1Title'), desc: t('step1Desc') },
                                        { title: t('step2Title'), desc: t('step2Desc') },
                                        { title: t('step3Title'), desc: t('step3Desc') }
                                    ].map((step, i) => (
                                        <div key={i} className="flex gap-4">
                                            <div className="w-10 h-10 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                                {i + 1}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold mb-1">{step.title}</h4>
                                                <p className="text-sm text-muted">{step.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/10">
                                <h3 className="text-xl font-bold mb-4">{t('whyMattersTitle')}</h3>
                                <ul className="space-y-3">
                                    {[t('benefit1'), t('benefit2'), t('benefit3'), t('benefit4')].map((benefit, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <Zap className="w-5 h-5 text-lime-400 shrink-0 mt-0.5" />
                                            <span className="text-muted">{benefit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Notify Me CTA */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <GlassCard className="p-12 text-center border-purple-400/20">
                            <h2 className="text-4xl font-bold mb-4">
                                {t('ctaTitle')}
                            </h2>
                            <p className="text-xl text-muted mb-8">
                                {t('ctaSubtitle')}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/register">
                                    <Button size="lg" className="btn-neon-gradient w-full sm:w-auto">
                                        {t('ctaButton1')}
                                    </Button>
                                </Link>
                                <Link href="/crypto-rebates">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                                        {t('ctaButton2')}
                                    </Button>
                                </Link>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>
        </div>
    );
}
