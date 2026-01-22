'use client';

import { FadeIn } from '@/components/ui/animations';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { EXCHANGES } from '@/lib/data/exchanges';
import { motion } from '@/lib/motion';
import { TrendingUp, Users, CheckCircle, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';

const TOP_EXCHANGES = [
    { slug: 'binance', users: '15.2K', totalRebate: '$2.4M', avgDaily: '$8.2K' },
    { slug: 'okx', users: '12.8K', totalRebate: '$1.8M', avgDaily: '$6.5K' },
    { slug: 'bybit', users: '10.5K', totalRebate: '$1.6M', avgDaily: '$5.8K' },
    { slug: 'kucoin', users: '8.3K', totalRebate: '$980K', avgDaily: '$3.2K' },
    { slug: 'bitget', users: '6.7K', totalRebate: '$750K', avgDaily: '$2.5K' },
    { slug: 'mexc', users: '5.4K', totalRebate: '$620K', avgDaily: '$2.1K' },
];

export function PartnerShowcaseEnhanced() {
    const t = useTranslations('landing.partners');
    return (
        <section className="relative py-28 overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent" />
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />

            <div className="container mx-auto px-4 relative z-10">
                <FadeIn className="text-center mb-16">
                    <SectionTag variant="cyan" className="mb-6">
                        {t('tag')}
                    </SectionTag>
                    <h2 className="text-5xl sm:text-6xl font-bold mb-6 tracking-tight">
                        {t('title')} <span className="text-gradient">{t('titleHighlight')}</span>
                    </h2>
                    <p className="text-xl sm:text-2xl text-muted max-w-3xl mx-auto leading-relaxed">
                        {t('subtitle')}
                    </p>
                </FadeIn>

                {/* Stats Overview Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto mb-12"
                >
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-lime-400 mb-1">6+</div>
                        <div className="text-xs text-muted">{t('topExchanges')}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-cyan-400 mb-1">59K+</div>
                        <div className="text-xs text-muted">{t('activeUsers')}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-purple-400 mb-1">$8.1M</div>
                        <div className="text-xs text-muted">{t('totalRebates')}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-orange-400 mb-1">$28.3K</div>
                        <div className="text-xs text-muted">{t('dailyPayouts')}</div>
                    </div>
                </motion.div>

                {/* Exchange Cards Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                    {TOP_EXCHANGES.map((item, index) => {
                        const exchange = EXCHANGES[item.slug];
                        return (
                            <motion.div
                                key={item.slug}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <GlassCard className="p-6 hover:border-cyan-400/40 transition-all group">
                                    {/* Header */}
                                    <div className="flex items-center gap-4 mb-4 pb-4 border-b border-white/10">
                                        <div className="relative">
                                            <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <ExchangeLogo slug={item.slug} className="w-12 h-12 relative z-10" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-lg font-bold">{exchange.name}</h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <TrendingUp className="w-3 h-3 text-lime-400" />
                                                <span className="text-lg font-bold text-lime-400">
                                                    {(exchange.rebateRate * 100).toFixed(0)}%
                                                </span>
                                                <span className="text-xs text-muted">{t('rebateLabel')}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2 text-muted">
                                                <Users className="w-4 h-4" />
                                                <span>{t('users')}</span>
                                            </div>
                                            <span className="font-semibold text-cyan-400">{item.users}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2 text-muted">
                                                <CheckCircle className="w-4 h-4" />
                                                <span>{t('totalRebates')}</span>
                                            </div>
                                            <span className="font-semibold text-lime-400">{item.totalRebate}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2 text-muted">
                                                <Zap className="w-4 h-4" />
                                                <span>{t('avgDaily')}</span>
                                            </div>
                                            <span className="font-semibold text-purple-400">{item.avgDaily}</span>
                                        </div>
                                    </div>

                                    {/* Status Badge */}
                                    <div className="mt-4 pt-4 border-t border-white/10">
                                        <div className="flex items-center justify-center gap-2 text-xs">
                                            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                                            <span className="text-emerald-400 font-semibold">{t('activeStatus')}</span>
                                        </div>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Bottom note */}
                <FadeIn className="text-center mt-12">
                    <p className="text-muted text-sm">
                        {t('notePrefix')} <span className="text-lime-400 font-semibold">{t('noteDaily')}</span> {t('noteSeparator')}
                        {t('noteMiddle')} <span className="text-cyan-400 font-semibold">{t('note247')}</span>
                    </p>
                </FadeIn>
            </div>
        </section>
    );
}
