'use client';

import { useState, useMemo, useCallback } from 'react';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
// Badge removed - unused
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { getExchangesByCategory, getTotalRebate, type ExchangeData } from '@/lib/data/exchanges';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

type CategoryFilter = 'all' | 'cex' | 'dex' | 'forex';


export default function ExchangesPage() {
    const t = useTranslations('exchanges');
    const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

    // Memoize filtered exchanges to prevent recalculation
    const exchanges = useMemo(() =>
        getExchangesByCategory(activeCategory),
        [activeCategory]
    );

    // Memoize filter handler
    const handleCategoryChange = useCallback((category: CategoryFilter) => {
        setActiveCategory(category);
    }, []);

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent overflow-hidden">
                {/* Background Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                    <span className="text-[120px] lg:text-[200px] font-black tracking-tighter">
                        EXCHANGES
                    </span>
                </div>

                <div className="relative container mx-auto px-4">
                    <div className="text-center space-y-6 max-w-4xl mx-auto">
                        <SectionTag>{t('tag')}</SectionTag>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                            {t('title')}{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                {t('titleHighlight')}
                            </span>
                        </h1>

                        <p className="text-xl sm:text-2xl text-muted leading-relaxed">
                            {t('subtitle')}
                        </p>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto pt-4">
                            <GlassCard className="p-4 text-center">
                                <div className="text-3xl font-bold text-lime-400">{exchanges.length}+</div>
                                <div className="text-sm text-muted">{t('statsExchanges')}</div>
                            </GlassCard>
                            <GlassCard className="p-4 text-center">
                                <div className="text-3xl font-bold text-lime-400">50%</div>
                                <div className="text-sm text-muted">{t('statsMaxRebate')}</div>
                            </GlassCard>
                            <GlassCard className="p-4 text-center">
                                <div className="text-3xl font-bold text-lime-400">10K+</div>
                                <div className="text-sm text-muted">{t('statsTraders')}</div>
                            </GlassCard>
                        </div>
                    </div>
                </div>
            </section>

            {/* Comparison Table Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    {/* Category Tabs */}
                    <div className="flex justify-center gap-3 mb-12">
                        {(['all', 'cex', 'dex', 'forex'] as const).map(category => (
                            <button
                                key={category}
                                onClick={() => handleCategoryChange(category)}
                                className={cn(
                                    'px-6 py-3 rounded-lg font-semibold transition-all',
                                    'border backdrop-blur-xl',
                                    activeCategory === category
                                        ? 'bg-lime-400/20 border-lime-400/60 text-lime-400'
                                        : 'bg-white/5 border-white/10 text-muted hover:border-lime-400/30'
                                )}
                            >
                                {category === 'all' ? t('tabAll') : category === 'cex' ? t('tabCEX') : category === 'dex' ? t('tabDEX') : t('tabForex')}
                                {category === 'dex' || category === 'forex' ? ` ${t('soonLabel')}` : ''}
                            </button>
                        ))}
                    </div>

                    {/* Exchanges Grid */}
                    <div className="space-y-4">
                        {exchanges.map(exchange => (
                            <ExchangeRow key={exchange.slug} exchange={exchange} />
                        ))}

                        {exchanges.length === 0 && (
                            <GlassCard className="p-12 text-center">
                                <p className="text-lg text-muted">
                                    {t('noExchanges')}
                                </p>
                            </GlassCard>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}

function ExchangeRow({ exchange }: { exchange: ExchangeData }) {
    const t = useTranslations('exchanges');
    const totalRebate = getTotalRebate(exchange);

    return (
        <GlassCard className="p-6 hover:border-lime-400/30 transition-all group">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Logo + Name */}
                <div className="md:col-span-3 flex items-center gap-4">
                    <ExchangeLogo slug={exchange.slug} className="w-12 h-12 shrink-0" />
                    <div>
                        <h3 className="text-xl font-bold">{exchange.name}</h3>
                        <p className="text-sm text-muted line-clamp-1">{exchange.description}</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="md:col-span-6 grid grid-cols-3 gap-4 text-center">
                    <div>
                        <div className="text-sm text-muted mb-1">{t('dailyRebate')}</div>
                        <div className="text-2xl font-bold">{(exchange.rebateRate * 100).toFixed(0)}%</div>
                    </div>
                    <div>
                        <div className="text-sm text-muted mb-1">{t('weeklyBonus')}</div>
                        <div className="text-2xl font-bold text-cyan-400">
                            {exchange.weeklyBonus > 0 ? `+${(exchange.weeklyBonus * 100).toFixed(0)}%` : '—'}
                        </div>
                    </div>
                    <div>
                        <div className="text-sm text-muted mb-1">{t('totalRebate')}</div>
                        <div className="text-2xl font-bold text-lime-400">
                            {(totalRebate * 100).toFixed(0)}%
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="md:col-span-3 flex flex-col sm:flex-row gap-2">
                    <Link href={`/exchanges/${exchange.slug}`} className="flex-1">
                        <Button variant="secondary" size="sm" className="w-full">
                            {t('detailsButton')}
                            <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                    <a href={exchange.registerUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                        <Button size="sm" className="w-full btn-neon-gradient">
                            {t('registerButton')}
                            <ExternalLink className="w-4 h-4 ml-1" />
                        </Button>
                    </a>
                </div>
            </div>
        </GlassCard>
    );
}
