'use client';

import { notFound } from 'next/navigation';
import { EXCHANGES, getTotalRebate } from '@/lib/data/exchanges';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { Copy, CheckCircle, ExternalLink, BookOpen } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { use } from 'react';

interface PageProps {
    params: Promise<{
        slug: string;
        locale: string;
    }>;
}

export default function ExchangeDetailPage({ params }: PageProps) {
    const { slug } = use(params);
    const t = useTranslations('exchangeDetail');
    const exchange = EXCHANGES[slug];

    if (!exchange) {
        notFound();
    }

    const totalRebate = getTotalRebate(exchange);
    const totalRebatePercent = (totalRebate * 100).toFixed(0);

    return (
        <div className="min-h-screen">
            {/* Hero Card Section */}
            <section className="relative py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto space-y-8">
                        {/* Breadcrumb */}
                        <div className="flex items-center gap-2 text-sm text-muted">
                            <Link href="/exchanges" className="hover:text-lime-400 transition-colors">
                                {t('breadcrumbExchanges')}
                            </Link>
                            <span>/</span>
                            <span className="text-foreground">{exchange.name}</span>
                        </div>

                        {/* Hero Card */}
                        <GlassCard className="p-8 border-lime-400/20">
                            <div className="flex flex-col lg:flex-row gap-8 items-start">
                                {/* Logo + Info */}
                                <div className="flex items-center gap-6">
                                    <ExchangeLogo slug={exchange.slug} className="w-24 h-24 shrink-0" />
                                    <div className="space-y-2">
                                        <Badge className="bg-lime-400/20 text-lime-400 border-lime-400/30">
                                            {t('officialCampaign')}
                                        </Badge>
                                        <h1 className="text-4xl font-bold">
                                            {exchange.name} {totalRebatePercent}% {t('rebateSuffix')}
                                        </h1>
                                        <p className="text-lg text-muted">{exchange.description}</p>
                                    </div>
                                </div>

                                {/* Stats Grid */}
                                <div className="grid grid-cols-3 gap-4 lg:ml-auto">
                                    <div className="text-center p-4 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">{t('dailyRebate')}</div>
                                        <div className="text-2xl font-bold">
                                            {(exchange.rebateRate * 100).toFixed(0)}%
                                        </div>
                                    </div>
                                    <div className="text-center p-4 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">{t('weeklyBonus')}</div>
                                        <div className="text-2xl font-bold text-cyan-400">
                                            {exchange.weeklyBonus > 0 ? `+${(exchange.weeklyBonus * 100).toFixed(0)}%` : '—'}
                                        </div>
                                    </div>
                                    <div className="text-center p-4 rounded-lg bg-lime-400/10 border border-lime-400/30">
                                        <div className="text-sm text-muted mb-1">{t('totalRebate')}</div>
                                        <div className="text-2xl font-bold text-lime-400">
                                            {totalRebatePercent}%
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Referral Code */}
                            <div className="mt-8 pt-8 border-t border-white/10">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div>
                                        <label className="text-sm text-muted mb-2 block">{t('referralCodeLabel')}</label>
                                        <div className="flex items-center gap-3">
                                            <code className="text-2xl font-mono font-bold text-lime-400 bg-black/40 px-4 py-2 rounded-lg">
                                                {exchange.referralCode}
                                            </code>
                                            <button className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/10 hover:border-lime-400/30">
                                                <Copy className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    <Button size="lg" className="btn-neon-gradient">
                                        {t('registerButton')}
                                        <ExternalLink className="w-5 h-5 ml-2" />
                                    </Button>
                                </div>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <SectionTag>{t('featuresTag')}</SectionTag>
                        <h2 className="text-4xl font-bold mb-8">
                            {t('featuresTitle')}{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                {exchange.name}
                            </span>{' '}
                            {t('featuresTitleSuffix')}
                        </h2>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {exchange.features.map((feature, index) => (
                                <GlassCard key={index} className="p-6 text-center">
                                    <CheckCircle className="w-8 h-8 text-lime-400 mx-auto mb-3" />
                                    <h3 className="font-semibold">{feature}</h3>
                                </GlassCard>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Getting Started Guide */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <SectionTag>{t('setupTag')}</SectionTag>
                        <h2 className="text-4xl font-bold mb-8">
                            {t('setupTitle')}
                        </h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* New User Guide */}
                            <GlassCard className="p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Badge className="bg-cyan-400/20 text-cyan-400 border-cyan-400/30">
                                        {t('newUserBadge')}
                                    </Badge>
                                    <h3 className="text-2xl font-bold">{t('newUserTitle')}</h3>
                                </div>

                                <ol className="space-y-4">
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            1
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">{t('newUserStep1Title')}</h4>
                                            <p className="text-sm text-muted">{t('newUserStep1Desc')}</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            2
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">{t('newUserStep2Title')} {exchange.name}</h4>
                                            <p className="text-sm text-muted">{t('newUserStep2Desc')} <code className="text-lime-400">{exchange.referralCode}</code></p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            3
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">{t('newUserStep3Title')}</h4>
                                            <p className="text-sm text-muted">{t('newUserStep3Desc', { rate: totalRebatePercent })}</p>
                                        </div>
                                    </li>
                                </ol>
                            </GlassCard>

                            {/* Existing User Guide */}
                            <GlassCard className="p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Badge className="bg-purple-400/20 text-purple-400 border-purple-400/30">
                                        {t('existingUserBadge')}
                                    </Badge>
                                    <h3 className="text-2xl font-bold">{t('existingUserTitle')}</h3>
                                </div>

                                <ol className="space-y-4">
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            1
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">{t('existingUserStep1Title')}</h4>
                                            <p className="text-sm text-muted">{t('existingUserStep1Desc', { exchange: exchange.name })}</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            2
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">{t('existingUserStep2Title')}</h4>
                                            <p className="text-sm text-muted">{t('existingUserStep2Desc')}</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            3
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">{t('existingUserStep3Title')}</h4>
                                            <p className="text-sm text-muted">{t('existingUserStep3Desc', { rate: totalRebatePercent })}</p>
                                        </div>
                                    </li>
                                </ol>
                            </GlassCard>
                        </div>

                        <div className="mt-8 text-center">
                            <Link href="/how-it-works">
                                <Button variant="secondary" size="lg">
                                    <BookOpen className="w-5 h-5 mr-2" />
                                    {t('guideButton')}
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <GlassCard className="p-12 text-center border-lime-400/20">
                            <h2 className="text-4xl font-bold mb-4">
                                {t('ctaTitle')}
                            </h2>
                            <p className="text-xl text-muted mb-8">
                                {t('ctaSubtitle', { rate: totalRebatePercent, exchange: exchange.name })}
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
