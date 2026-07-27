'use client';

import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { Button } from '@/components/ui/button';
import { FadeIn } from '@/components/ui/animations';
import { motion } from '@/lib/motion';
import { useState } from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';

type ExchangeType = 'cex' | 'dex' | 'forex';

interface ExchangeInfo {
    id: string;
    name: string;
    dailyRebate: number;
    weeklyBonus: number;
    totalRebate: number;
    referralCode: string;
    registerUrl: string;
    guideUrl: string;
}

const EXCHANGES: Record<ExchangeType, ExchangeInfo[]> = {
    cex: [
        {
            id: 'binance',
            name: 'Binance',
            dailyRebate: 40,
            weeklyBonus: 5,
            totalRebate: 45,
            referralCode: 'TRADINGHEIST',
            registerUrl: 'https://binance.com',
            guideUrl: '/exchanges/binance'
        },
        {
            id: 'okx',
            name: 'OKX',
            dailyRebate: 40,
            weeklyBonus: 5,
            totalRebate: 45,
            referralCode: 'TRADINGHEIST',
            registerUrl: 'https://okx.com',
            guideUrl: '/exchanges/okx'
        },
        {
            id: 'bybit',
            name: 'Bybit',
            dailyRebate: 40,
            weeklyBonus: 5,
            totalRebate: 45,
            referralCode: 'TRADINGHEIST',
            registerUrl: 'https://bybit.com',
            guideUrl: '/exchanges/bybit'
        },
        {
            id: 'bingx',
            name: 'BingX',
            dailyRebate: 40,
            weeklyBonus: 5,
            totalRebate: 45,
            referralCode: 'TRADINGHEIST',
            registerUrl: 'https://bingx.com',
            guideUrl: '/exchanges/bingx'
        },
        {
            id: 'mexc',
            name: 'MEXC',
            dailyRebate: 40,
            weeklyBonus: 5,
            totalRebate: 45,
            referralCode: 'TRADINGHEIST',
            registerUrl: 'https://mexc.com',
            guideUrl: '/exchanges/mexc'
        },
        {
            id: 'bitget',
            name: 'Bitget',
            dailyRebate: 35,
            weeklyBonus: 5,
            totalRebate: 40,
            referralCode: 'TRADINGHEIST',
            registerUrl: 'https://bitget.com',
            guideUrl: '/exchanges/bitget'
        },
        {
            id: 'kucoin',
            name: 'KuCoin',
            dailyRebate: 35,
            weeklyBonus: 5,
            totalRebate: 40,
            referralCode: 'TRADINGHEIST',
            registerUrl: 'https://kucoin.com',
            guideUrl: '/exchanges/kucoin'
        }
    ],
    dex: [],
    forex: []
};

export function ExchangeListSection() {
    const t = useTranslations('exchangeList');
    const [activeTab, setActiveTab] = useState<ExchangeType>('cex');
    const exchanges = EXCHANGES[activeTab];

    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-transparent via-purple-400/5 to-transparent py-28">
            {/* Background Decorative Text */}
            <motion.div
                className="absolute text-[160px] font-bold text-lime-400 opacity-[0.03] right-10 top-1/4 select-none pointer-events-none leading-none hidden lg:block"
                animate={{ opacity: [0.02, 0.05, 0.02] }}
                transition={{ duration: 4, ease: "easeInOut" }}
            >
                EXCHANGES
            </motion.div>

            {/* Floating Gradient Orbs */}
            <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-lime-500/10 rounded-full blur-2xl" />
            <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-2xl" />

            <div className="container mx-auto px-4 relative z-10">
                {/* Section Header */}
                <FadeIn className="text-center mb-12">
                    <SectionTag variant="lime" className="mb-6">
                        {t('tag')}
                    </SectionTag>
                    <h2 className="text-5xl sm:text-6xl font-bold mb-6 text-foreground tracking-tight">
                        {t('title')} <span className="text-gradient">{t('titleHighlight')}</span>
                    </h2>
                    <p className="text-xl sm:text-2xl text-muted max-w-3xl mx-auto leading-relaxed">
                        {t('subtitle')}
                    </p>
                </FadeIn>

                {/* Tabs */}
                <div className="flex justify-center gap-2 mb-8">
                    {[
                        { key: 'cex' as ExchangeType, label: t('tabCEX'), count: EXCHANGES.cex.length },
                        { key: 'dex' as ExchangeType, label: t('tabDEX'), count: EXCHANGES.dex.length },
                        { key: 'forex' as ExchangeType, label: t('tabForex'), count: EXCHANGES.forex.length }
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            disabled={tab.count === 0}
                            className={`
                                px-6 py-3 rounded-xl font-semibold transition-all duration-300
                                ${activeTab === tab.key
                                    ? 'bg-gradient-to-r from-cyan-500 to-lime-500 text-white shadow-lg shadow-lime-500/30'
                                    : tab.count === 0
                                        ? 'bg-white/5 text-muted cursor-not-allowed'
                                        : 'bg-white/5 text-muted hover:bg-white/10 hover:text-foreground'
                                }
                            `}
                        >
                            {tab.label}
                            {tab.count > 0 && (
                                <span className="ml-2 text-xs opacity-70">({tab.count})</span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Exchange Table */}
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="max-w-6xl mx-auto"
                >
                    {exchanges.length === 0 ? (
                        <div className="text-center py-16">
                            <p className="text-xl text-muted">{t('comingSoon')}</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {exchanges.map((exchange, index) => (
                                <motion.div
                                    key={exchange.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <GlassCard className="p-4 sm:p-6 hover:border-lime-400/30 transition-all duration-300">
                                        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4">
                                            {/* Exchange Logo & Name */}
                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                <ExchangeLogo slug={exchange.id} className="w-12 h-12" />
                                                <div>
                                                    <div className="font-bold text-foreground text-lg">
                                                        {exchange.name}
                                                    </div>
                                                    <div className="text-xs text-muted">
                                                        {t('codeLabel')} <span className="text-lime-400 font-mono">{exchange.referralCode}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Rebate Info */}
                                            <div className="flex items-center gap-6">
                                                <div className="text-center">
                                                    <div className="text-sm text-muted mb-1">{t('dailyLabel')}</div>
                                                    <div className="text-lg font-bold text-foreground">{exchange.dailyRebate}%</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-sm text-muted mb-1">{t('bonusLabel')}</div>
                                                    <div className="text-lg font-bold text-cyan-400">+{exchange.weeklyBonus}%</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-sm text-muted mb-1">{t('totalLabel')}</div>
                                                    <div className="text-2xl font-bold text-lime-400">{exchange.totalRebate}%</div>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    href={exchange.registerUrl}
                                                    className="btn-neon-gradient whitespace-nowrap text-sm"
                                                >
                                                    {t('registerButton')} <ExternalLink className="w-3 h-3 ml-1" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    href={exchange.guideUrl}
                                                    className="btn-neon-gradient whitespace-nowrap text-sm"
                                                >
                                                    <BookOpen className="w-4 h-4" /> {t('guideButton')}
                                                </Button>
                                            </div>
                                        </div>
                                    </GlassCard>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>
        </section>
    );
}
