'use client';

import { motion } from '@/lib/motion';
import { TrendingUp } from 'lucide-react';
import { useTranslations } from 'next-intl';

// Simulated live rebate data (like Backcom.io ticker)
const LIVE_REBATES = [
    { exchange: 'OKX', uid: '***23528', amount: 2.35 },
    { exchange: 'Bybit', uid: '***78104', amount: 5.80 },
    { exchange: 'Binance', uid: '***44019', amount: 12.25 },
    { exchange: 'BingX', uid: '***90211', amount: 1.46 },
    { exchange: 'Bybit', uid: '***19372', amount: 3.14 },
    { exchange: 'OKX', uid: '***64091', amount: 0.97 },
    { exchange: 'BingX', uid: '***51763', amount: 4.62 },
    { exchange: 'Binance', uid: '***88026', amount: 7.90 },
    { exchange: 'OKX', uid: '***10583', amount: 6.21 },
    { exchange: 'Binance', uid: '***33210', amount: 1.88 },
    { exchange: 'Bybit', uid: '***60955', amount: 9.47 },
    { exchange: 'BingX', uid: '***77402', amount: 0.63 },
    { exchange: 'Binance', uid: '***51904', amount: 15.30 },
    { exchange: 'OKX', uid: '***44871', amount: 3.76 },
];

export function RealTimeRebateTicker() {
    const t = useTranslations('landing.ticker');
    // Duplicate array for seamless loop
    const doubledRebates = [...LIVE_REBATES, ...LIVE_REBATES];

    return (
        <section className="relative py-8 overflow-hidden bg-gradient-to-r from-cyan-400/5 via-lime-400/5 to-cyan-400/5">
            {/* Header */}
            <div className="container mx-auto px-4 mb-6">
                <div className="flex items-center justify-center gap-3">
                    <TrendingUp className="w-5 h-5 text-lime-400" />
                    <h3 className="text-lg font-semibold text-foreground">
                        {t('title')}
                        <span className="ml-2 text-sm text-muted font-normal">{t('subtitle')}</span>
                    </h3>
                </div>
            </div>

            {/* Infinite scrolling ticker */}
            <div className="relative">
                <motion.div
                    className="flex gap-4"
                    animate={{
                        x: [0, -50 * LIVE_REBATES.length] // Move by half the total width
                    }}
                    transition={{
                        x: {
                            repeat: Infinity,
                            repeatType: 'loop',
                            duration: 40,
                            ease: 'linear'
                        }
                    }}
                >
                    {doubledRebates.map((rebate, index) => (
                        <div
                            key={`${rebate.uid}-${index}`}
                            className="flex-shrink-0 px-4 py-2 bg-white/5 border border-white/10 rounded-lg backdrop-blur-sm min-w-[240px]"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-cyan-400">{rebate.exchange}</span>
                                    <span className="text-xs text-muted">UID: {rebate.uid}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <span className="text-sm font-bold text-lime-400">
                                        ${rebate.amount.toFixed(2)}
                                    </span>
                                    <span className="text-xs text-muted">rebate</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </motion.div>

                {/* Gradient fade edges */}
                <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-black to-transparent pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-black to-transparent pointer-events-none" />
            </div>
        </section>
    );
}
