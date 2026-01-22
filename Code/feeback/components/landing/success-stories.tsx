'use client';

import { FadeIn } from '@/components/ui/animations';
import { GlassCard } from '@/components/ui/glass-card';
import { SectionTag } from '@/components/ui/section-tag';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { motion } from '@/lib/motion';
import { Quote, TrendingUp, DollarSign, Star } from 'lucide-react';
import { useTranslations } from 'next-intl';

const SUCCESS_STORIES = [
    {
        name: 'Michael Chen',
        role: 'Day Trader',
        avatar: '👨‍💼',
        exchange: 'binance',
        tradingVolume: '$2.4M',
        rebateEarned: '$8,420',
        quoteKey: 'quote1',
        rating: 5
    },
    {
        name: 'Sarah Williams',
        role: 'Swing Trader',
        avatar: '👩‍💻',
        exchange: 'okx',
        tradingVolume: '$980K',
        rebateEarned: '$3,150',
        quoteKey: 'quote2',
        rating: 5
    },
    {
        name: 'David Park',
        role: 'Futures Trader',
        avatar: '🧑‍🚀',
        exchange: 'bybit',
        tradingVolume: '$5.1M',
        rebateEarned: '$15,680',
        quoteKey: 'quote3',
        rating: 5
    }
];

const LIVE_STATS = [
    { label: 'Total Rebates Paid', value: '$8.1M+', icon: DollarSign, color: 'lime' },
    { label: 'Active Traders', value: '12.5K+', icon: TrendingUp, color: 'cyan' },
    { label: 'Average Rebate', value: '45%', icon: Star, color: 'purple' }
];

export function SuccessStories() {
    const t = useTranslations('landing.successStories');

    const LIVE_STATS = [
        { label: t('totalPaid'), value: '$8.1M+', icon: DollarSign, color: 'lime' },
        { label: t('activeTraders'), value: '12.5K+', icon: TrendingUp, color: 'cyan' },
        { label: t('averageRebate'), value: '45%', icon: Star, color: 'purple' }
    ];

    return (
        <section className="relative py-28 overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent" />
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />

            <div className="container mx-auto px-4 relative z-10">
                {/* Header */}
                <FadeIn className="text-center mb-16">
                    <SectionTag variant="purple" className="mb-6">
                        {t('tag')}
                    </SectionTag>
                    <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
                        {t('title')} <span className="text-gradient">{t('titleHighlight')}</span>
                    </h2>
                    <p className="text-xl text-muted max-w-3xl mx-auto">
                        {t('subtitle')}
                    </p>
                </FadeIn>

                {/* Live Stats Bar */}
                <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto mb-16">
                    {LIVE_STATS.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <GlassCard className={`p-6 text-center border-${stat.color}-400/20 hover:border-${stat.color}-400/40 transition-all`}>
                                    <Icon className={`w-8 h-8 mx-auto mb-3 text-${stat.color}-400`} />
                                    <div className="text-3xl font-bold text-gradient mb-1">{stat.value}</div>
                                    <div className="text-sm text-muted uppercase tracking-wider">{stat.label}</div>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Success Stories Grid */}
                <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                    {SUCCESS_STORIES.map((story, index) => (
                        <motion.div
                            key={story.name}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.15 }}
                        >
                            <GlassCard className="p-6 h-full flex flex-col hover:border-lime-400/40 transition-all group">
                                {/* Quote Icon */}
                                <div className="mb-4">
                                    <div className="w-12 h-12 rounded-full bg-lime-400/10 flex items-center justify-center group-hover:bg-lime-400/20 transition-colors">
                                        <Quote className="w-6 h-6 text-lime-400" />
                                    </div>
                                </div>

                                {/* Quote Text */}
                                <blockquote className="text-muted leading-relaxed mb-6 flex-grow">
                                    "{t(story.quoteKey as any)}"
                                </blockquote>

                                {/* Stats Grid */}
                                <div className="grid grid-cols-2 gap-3 mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
                                    <div>
                                        <div className="text-xs text-muted mb-1">{t('tradingVolume')}</div>
                                        <div className="text-lg font-bold text-cyan-400">{story.tradingVolume}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-muted mb-1">{t('rebateEarned')}</div>
                                        <div className="text-lg font-bold text-emerald-400">{story.rebateEarned}</div>
                                    </div>
                                    <div className="col-span-2">
                                        <div className="text-xs text-muted">{t('timeframe')}</div>
                                    </div>
                                </div>

                                {/* User Info */}
                                <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                                    <div className="text-4xl">{story.avatar}</div>
                                    <div className="flex-1">
                                        <div className="font-bold text-foreground">{story.name}</div>
                                        <div className="text-sm text-muted">{story.role}</div>
                                    </div>
                                    <ExchangeLogo slug={story.exchange} className="w-10 h-10 opacity-70" />
                                </div>

                                {/* Rating */}
                                <div className="flex gap-1 mt-4">
                                    {Array.from({ length: story.rating }).map((_, i) => (
                                        <Star key={i} className="w-4 h-4 fill-lime-400 text-lime-400" />
                                    ))}
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>

                {/* Bottom Note */}
                <p className="text-center text-sm text-muted mt-12 max-w-2xl mx-auto">
                    {t('disclaimer')}
                </p>
            </div>
        </section>
    );
}
