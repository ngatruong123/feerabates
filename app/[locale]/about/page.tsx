'use client';

import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Shield, Target, Users, TrendingUp, CheckCircle, Heart, Zap, Award } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

export default function AboutPage() {
    const t = useTranslations('about');

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-24 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent overflow-hidden">
                {/* Background Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                    <span className="text-[120px] lg:text-[200px] font-black tracking-tighter">
                        ABOUT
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
                    </div>
                </div>
            </section>

            {/* Trust Stats */}
            <section className="py-12">
                <div className="container mx-auto px-4">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
                        <GlassCard className="p-6 text-center border-lime-400/20">
                            <TrendingUp className="w-12 h-12 text-lime-400 mx-auto mb-3" />
                            <div className="text-4xl font-bold mb-1">$250K+</div>
                            <div className="text-sm text-muted">{t('statRebatesPaid')}</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Users className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
                            <div className="text-4xl font-bold mb-1">10K+</div>
                            <div className="text-sm text-muted">{t('statActiveTraders')}</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Shield className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                            <div className="text-4xl font-bold mb-1">7</div>
                            <div className="text-sm text-muted">{t('statPartnerExchanges')}</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Award className="w-12 h-12 text-lime-400 mx-auto mb-3" />
                            <div className="text-4xl font-bold mb-1">50%</div>
                            <div className="text-sm text-muted">{t('statMaxRebate')}</div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Our Story */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>{t('storyTag')}</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                {t('storyTitle')}{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    {t('storyTitleHighlight')}
                                </span>
                            </h2>
                        </div>

                        <GlassCard className="p-8 space-y-6">
                            <p className="text-lg leading-relaxed text-muted">
                                {t('storyPara1')}
                            </p>

                            <p className="text-lg leading-relaxed text-muted">
                                {t('storyPara2')}
                            </p>

                            <p className="text-lg leading-relaxed text-muted">
                                {t('storyPara3')}
                            </p>

                            <div className="pt-6 border-t border-white/10">
                                <p className="text-lg font-semibold text-lime-400">
                                    {t('storyClosing')}
                                </p>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Core Values */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>{t('valuesTag')}</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                {t('valuesTitle')}{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    {t('valuesTitleHighlight')}
                                </span>
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Transparency */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-cyan-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Shield className="w-8 h-8 text-cyan-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t('valueTransparencyTitle')}</h3>
                                <p className="text-muted">
                                    {t('valueTransparencyDesc')}
                                </p>
                            </GlassCard>

                            {/* Trader-First */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Target className="w-8 h-8 text-lime-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t('valueTraderFirstTitle')}</h3>
                                <p className="text-muted">
                                    {t('valueTraderFirstDesc')}
                                </p>
                            </GlassCard>

                            {/* Trust */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-purple-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Heart className="w-8 h-8 text-purple-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t('valueTrustTitle')}</h3>
                                <p className="text-muted">
                                    {t('valueTrustDesc')}
                                </p>
                            </GlassCard>

                            {/* Innovation */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Zap className="w-8 h-8 text-lime-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t('valueInnovationTitle')}</h3>
                                <p className="text-muted">
                                    {t('valueInnovationDesc')}
                                </p>
                            </GlassCard>

                            {/* Community */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-cyan-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Users className="w-8 h-8 text-cyan-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t('valueCommunityTitle')}</h3>
                                <p className="text-muted">
                                    {t('valueCommunityDesc')}
                                </p>
                            </GlassCard>

                            {/* No Gatekeeping */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-purple-400/20 flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle className="w-8 h-8 text-purple-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t('valueNoGatekeepingTitle')}</h3>
                                <p className="text-muted">
                                    {t('valueNoGatekeepingDesc')}
                                </p>
                            </GlassCard>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Choose Trading Heist */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>{t('whyTag')}</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                {t('whyTitle')}{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    {t('whyTitleHighlight')}
                                </span>
                            </h2>
                        </div>

                        <div className="space-y-6">
                            <GlassCard className="p-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-lime-400/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-lime-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">{t('whyFeature1Title')}</h3>
                                        <p className="text-muted">
                                            {t('whyFeature1Desc')}
                                        </p>
                                    </div>
                                </div>
                            </GlassCard>

                            <GlassCard className="p-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-cyan-400/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-cyan-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">{t('whyFeature2Title')}</h3>
                                        <p className="text-muted">
                                            {t('whyFeature2Desc')}
                                        </p>
                                    </div>
                                </div>
                            </GlassCard>

                            <GlassCard className="p-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-purple-400/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-purple-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">{t('whyFeature3Title')}</h3>
                                        <p className="text-muted">
                                            {t('whyFeature3Desc')}
                                        </p>
                                    </div>
                                </div>
                            </GlassCard>

                            <GlassCard className="p-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-lime-400/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-lime-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">{t('whyFeature4Title')}</h3>
                                        <p className="text-muted">
                                            {t('whyFeature4Desc')}
                                        </p>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <GlassCard className="p-12 text-center border-lime-400/20">
                            <h2 className="text-4xl font-bold mb-4">
                                {t('ctaTitle')}
                            </h2>
                            <p className="text-xl text-muted mb-8">
                                {t('ctaSubtitle')}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/signup">
                                    <Button size="lg" className="btn-neon-gradient w-full sm:w-auto">
                                        {t('ctaButton1')}
                                    </Button>
                                </Link>
                                <Link href="/exchanges">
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
