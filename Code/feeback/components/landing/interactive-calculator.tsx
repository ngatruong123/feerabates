'use client';

import { useState, useDeferredValue } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Button } from '@/components/ui/button';
import { EXCHANGES } from '@/lib/data/exchanges';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { cn } from '@/lib/utils';
import { motion } from '@/lib/motion';
import { TrendingUp, DollarSign, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';

const EXCHANGE_LIST = Object.values(EXCHANGES);

export function InteractiveCalculator() {
    const t = useTranslations('calculator');
    const [monthlyVolume, setMonthlyVolume] = useState(50000);
    const [selectedExchange, setSelectedExchange] = useState('binance');

    // Defer heavy calculations to improve slider responsiveness
    const deferredVolume = useDeferredValue(monthlyVolume);

    const exchange = EXCHANGES[selectedExchange];
    const tradingFee = deferredVolume * exchange.fee;
    const monthlyRebate = tradingFee * exchange.rebateRate;
    const annualSavings = monthlyRebate * 12;
    const rebatePercentage = exchange.rebateRate * 100;

    return (
        <GlassCard className="p-6 sm:p-8 space-y-6 relative overflow-hidden border-white/10">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-lime-400/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-400/5 rounded-full blur-3xl" />

            {/* Header */}
            <div className="text-center space-y-3 relative z-10">
                <motion.div
                    className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-lime-400/20 to-cyan-400/20 border-2 border-lime-400/30"
                    animate={{
                        boxShadow: [
                            '0 0 20px rgba(163, 255, 0, 0.3)',
                            '0 0 40px rgba(163, 255, 0, 0.5)',
                            '0 0 20px rgba(163, 255, 0, 0.3)'
                        ]
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                    <DollarSign className="w-8 h-8 text-lime-400" strokeWidth={2.5} />
                </motion.div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {t('title')} <span className="text-gradient">{t('titleHighlight')}</span>
                </h3>
                <p className="text-sm text-muted max-w-md mx-auto">
                    {t('subtitle')}
                </p>
            </div>

            {/* Volume Input with Visual Feedback */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label htmlFor="volume-slider" className="text-sm font-semibold flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-lime-400" aria-hidden="true" />
                        {t('volumeLabel')}
                    </label>
                    <div className="text-2xl font-bold text-foreground font-mono bg-white/5 px-4 py-2 rounded-lg border border-cyan-400/30" aria-live="polite">
                        ${monthlyVolume.toLocaleString()}
                    </div>
                </div>
                <div className="relative">
                    <input
                        id="volume-slider"
                        type="range"
                        min="1000"
                        max="1000000"
                        step="1000"
                        value={monthlyVolume}
                        onChange={(e) => setMonthlyVolume(Number(e.target.value))}
                        aria-valuemin={1000}
                        aria-valuemax={1000000}
                        aria-valuenow={monthlyVolume}
                        aria-valuetext={`$${monthlyVolume.toLocaleString()} monthly trading volume`}
                        className="w-full h-3 bg-gradient-to-r from-cyan-500/20 to-lime-500/20 rounded-full appearance-none cursor-pointer 
                        [&::-webkit-slider-thumb]:appearance-none 
                        [&::-webkit-slider-thumb]:w-7 
                        [&::-webkit-slider-thumb]:h-7 
                        [&::-webkit-slider-thumb]:rounded-full 
                        [&::-webkit-slider-thumb]:bg-gradient-to-br 
                        [&::-webkit-slider-thumb]:from-cyan-400 
                        [&::-webkit-slider-thumb]:to-lime-400 
                        [&::-webkit-slider-thumb]:border-2 
                        [&::-webkit-slider-thumb]:border-white/30 
                        [&::-webkit-slider-thumb]:shadow-lg 
                        [&::-webkit-slider-thumb]:shadow-lime-400/50 
                        hover:[&::-webkit-slider-thumb]:scale-110 
                        active:[&::-webkit-slider-thumb]:scale-125
                        [&::-webkit-slider-thumb]:transition-transform
                        [&::-webkit-slider-thumb]:touch-action-none"
                    />
                    <div className="flex justify-between text-xs text-muted mt-2" aria-hidden="true">
                        <span>$1K</span>
                        <span>$1M</span>
                    </div>
                </div>
            </div>

            {/* Exchange Selector - Compact Grid */}
            <div className="space-y-3">
                <label className="text-sm font-semibold">{t('selectExchange')}</label>
                <div className="grid grid-cols-4 gap-2">
                    {EXCHANGE_LIST.map((ex) => (
                        <button
                            key={ex.slug}
                            onClick={() => setSelectedExchange(ex.slug)}
                            aria-label={`Select ${ex.name} exchange`}
                            aria-pressed={selectedExchange === ex.slug}
                            className={cn(
                                'p-2 rounded-lg border transition-all relative group',
                                selectedExchange === ex.slug
                                    ? 'border-lime-400/60 bg-lime-400/10 ring-2 ring-lime-400/30'
                                    : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                            )}
                        >
                            <ExchangeLogo slug={ex.slug} className="w-10 h-10 mx-auto" />
                            {selectedExchange === ex.slug && (
                                <motion.div
                                    layoutId="exchange-selected"
                                    className="absolute inset-0 border-2 border-lime-400 rounded-lg"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                        </button>
                    ))}
                </div>
                <div className="text-center p-2 bg-white/5 rounded-lg border border-white/10">
                    <span className="text-sm font-semibold text-foreground">{exchange.name}</span>
                    <span className="text-emerald-400 ml-2 text-sm font-bold">
                        {rebatePercentage}% {t('rebateLabel')}
                    </span>
                </div>
            </div>

            {/* Results - Large Visual Cards */}
            <div className="space-y-3">
                {/* Monthly Rebate - Primary Focus */}
                <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="relative overflow-hidden"
                >
                    <GlassCard variant="success" className="p-6 border-2 border-emerald-400/30">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-xs text-muted mb-1 uppercase tracking-wider">{t('monthlyRebate')}</div>
                                <AnimatedCounter
                                    value={monthlyRebate}
                                    prefix="$"
                                    className="text-4xl font-bold text-emerald-400"
                                />
                            </div>
                            <motion.div
                                animate={{ rotate: [0, 10, -10, 0] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <Sparkles className="w-12 h-12 text-emerald-400" />
                            </motion.div>
                        </div>
                    </GlassCard>
                </motion.div>

                {/* Secondary Metrics */}
                <div className="grid grid-cols-2 gap-3">
                    <GlassCard className="p-4 text-center border-orange-400/20">
                        <div className="text-xs text-muted mb-1">{t('feePaid')}</div>
                        <AnimatedCounter
                            value={tradingFee}
                            prefix="$"
                            className="text-xl font-bold text-orange-400"
                        />
                    </GlassCard>

                    <GlassCard className="p-4 text-center border-cyan-400/20">
                        <div className="text-xs text-muted mb-1">{t('annualSavings')}</div>
                        <AnimatedCounter
                            value={annualSavings}
                            prefix="$"
                            decimals={0}
                            className="text-xl font-bold text-cyan-400"
                        />
                    </GlassCard>
                </div>
            </div>

            {/* Simple Explanation */}
            <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="text-sm text-center text-foreground">
                    <span className="font-semibold">{t('explanationStart')} {rebatePercentage}%</span> {t('explanationMiddle')} {exchange.name}
                </div>
                <div className="text-xs text-muted text-center mt-1">
                    {t('explanationDetail')} <span className="text-emerald-400 font-semibold">${monthlyRebate.toFixed(2)}/{t('explanationMonth')}</span> {t('explanationYear')} <span className="text-cyan-400 font-semibold">${annualSavings.toFixed(0)}</span> {t('explanationYear')}
                </div>
            </div>

            {/* CTA */}
            <Button className="w-full btn-neon-gradient text-base" size="lg" href="/register">
                {t('ctaButton')}
            </Button>
        </GlassCard>
    );
}
