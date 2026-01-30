'use client';

import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { SectionTag } from '@/components/ui/section-tag';
import { Button } from '@/components/ui/button';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { EXCHANGES } from '@/lib/data/exchanges';
import { FadeIn } from '@/components/ui/animations';
import { motion, AnimatePresence } from '@/lib/motion';
import { Play, TrendingUp, DollarSign, Sparkles, ArrowRight, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

const EXCHANGE_LIST = Object.values(EXCHANGES);

interface Trade {
    id: number;
    exchange: string;
    amount: number;
    fee: number;
    rebate: number;
    timestamp: number;
}

export function InteractiveTradeSimulator() {
    const [selectedExchange, setSelectedExchange] = useState('binance');
    const [tradeAmount, setTradeAmount] = useState(10000);
    const [trades, setTrades] = useState<Trade[]>([]);
    const [totalFees, setTotalFees] = useState(0);
    const [totalRebates, setTotalRebates] = useState(0);
    const [isExecuting, setIsExecuting] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    const exchange = EXCHANGES[selectedExchange];
    const estimatedFee = tradeAmount * exchange.fee;
    const estimatedRebate = estimatedFee * exchange.rebateRate;

    const executeTrade = () => {
        setIsExecuting(true);
        setShowConfetti(true);

        const newTrade: Trade = {
            id: Date.now(),
            exchange: selectedExchange,
            amount: tradeAmount,
            fee: estimatedFee,
            rebate: estimatedRebate,
            timestamp: Date.now()
        };

        setTimeout(() => {
            setTrades(prev => [newTrade, ...prev].slice(0, 10));
            setTotalFees(prev => prev + estimatedFee);
            setTotalRebates(prev => prev + estimatedRebate);
            setIsExecuting(false);
        }, 800);

        setTimeout(() => setShowConfetti(false), 2000);
    };

    const resetSimulator = () => {
        setTrades([]);
        setTotalFees(0);
        setTotalRebates(0);
    };

    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-transparent via-purple-400/5 to-transparent py-28">
            {/* Confetti Effect */}
            <AnimatePresence>
                {showConfetti && (
                    <div className="absolute inset-0 pointer-events-none z-50">
                        {Array.from({ length: 30 }).map((_, i) => (
                            <motion.div
                                key={i}
                                className="absolute w-2 h-2 rounded-full"
                                style={{
                                    left: `${Math.random() * 100}%`,
                                    top: '50%',
                                    background: i % 2 === 0 ? '#a3ff00' : '#00d4ff'
                                }}
                                initial={{ y: 0, opacity: 1, scale: 1 }}
                                animate={{
                                    y: [0, -200, -400],
                                    x: [(Math.random() - 0.5) * 200],
                                    opacity: [1, 1, 0],
                                    rotate: [0, 360]
                                }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                            />
                        ))}
                    </div>
                )}
            </AnimatePresence>

            {/* Background Decorative Text */}
            <motion.div
                className="absolute text-[160px] font-bold text-cyan-400 opacity-[0.03] left-10 top-1/4 select-none pointer-events-none leading-none hidden lg:block"
                animate={{ opacity: [0.02, 0.05, 0.02] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                LIVE
            </motion.div>

            {/* Floating Gradient Orbs */}
            <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />

            <div className="container mx-auto px-4 relative z-10">
                {/* Section Header */}
                <FadeIn className="text-center mb-16">
                    <SectionTag variant="cyan" className="mb-6">
                        LIVE SIMULATOR
                    </SectionTag>
                    <h2 className="text-5xl sm:text-6xl font-bold mb-6 text-foreground tracking-tight">
                        Trade & Earn <span className="text-gradient">In Real-Time</span>
                    </h2>
                    <p className="text-xl sm:text-2xl text-muted max-w-3xl mx-auto leading-relaxed">
                        Simulate trades and watch your rebates accumulate instantly
                    </p>
                </FadeIn>

                {/* Main Simulator */}
                <div className="grid lg:grid-cols-5 gap-6 max-w-7xl mx-auto">
                    {/* Left: Trading Panel (40%) */}
                    <div className="lg:col-span-2 space-y-6">
                        <GlassCard className="p-6 space-y-6 border-cyan-400/20">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400/20 to-lime-400/20 flex items-center justify-center">
                                    <Play className="w-5 h-5 text-cyan-400" />
                                </div>
                                <h3 className="text-xl font-bold text-foreground">Trading Panel</h3>
                            </div>

                            {/* Exchange Selector */}
                            <div className="space-y-3">
                                <label className="text-sm font-semibold text-foreground">Select Exchange</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {EXCHANGE_LIST.slice(0, 4).map((ex) => (
                                        <button
                                            key={ex.slug}
                                            onClick={() => setSelectedExchange(ex.slug)}
                                            className={cn(
                                                'p-3 rounded-lg border transition-all relative',
                                                selectedExchange === ex.slug
                                                    ? 'border-cyan-400/60 bg-cyan-400/10 ring-2 ring-cyan-400/30'
                                                    : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                                            )}
                                        >
                                            <ExchangeLogo slug={ex.slug} className="w-10 h-10 mx-auto mb-2" />
                                            <div className="text-xs font-medium text-center">{ex.name}</div>
                                            <div className="text-[10px] text-lime-400 text-center mt-1">
                                                {(ex.rebateRate * 100).toFixed(0)}% back
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Amount Slider */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-semibold">Trade Amount</label>
                                    <div className="text-2xl font-bold text-foreground font-mono bg-cyan-400/10 px-4 py-2 rounded-lg border border-cyan-400/30">
                                        ${tradeAmount.toLocaleString()}
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min="1000"
                                    max="100000"
                                    step="1000"
                                    value={tradeAmount}
                                    onChange={(e) => setTradeAmount(Number(e.target.value))}
                                    className="w-full h-3 bg-gradient-to-r from-cyan-500/20 to-lime-500/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-br [&::-webkit-slider-thumb]:from-cyan-400 [&::-webkit-slider-thumb]:to-lime-400 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white/30 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-cyan-400/50 hover:[&::-webkit-slider-thumb]:scale-110 [&::-webkit-slider-thumb]:transition-transform"
                                />
                                <div className="flex justify-between text-xs text-muted">
                                    <span>$1K</span>
                                    <span>$100K</span>
                                </div>
                            </div>

                            {/* Estimated Preview */}
                            <div className="p-4 bg-gradient-to-r from-cyan-400/10 to-lime-400/10 rounded-lg border border-cyan-400/20 space-y-2">
                                <div className="text-xs text-muted uppercase tracking-wider">Estimated</div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted">Trading Fee:</span>
                                    <span className="text-base font-semibold text-orange-400">${estimatedFee.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted">Rebate ({(exchange.rebateRate * 100).toFixed(0)}%):</span>
                                    <span className="text-lg font-bold text-lime-400">${estimatedRebate.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Execute Button */}
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Button
                                    onClick={executeTrade}
                                    disabled={isExecuting}
                                    className="w-full btn-neon-gradient text-lg py-6 relative overflow-hidden"
                                    size="lg"
                                >
                                    {isExecuting ? (
                                        <span className="flex items-center gap-2">
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                            >
                                                <Sparkles className="w-5 h-5" />
                                            </motion.div>
                                            Executing Trade...
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            Execute Trade <ArrowRight className="w-5 h-5" />
                                        </span>
                                    )}
                                </Button>
                            </motion.div>
                        </GlassCard>
                    </div>

                    {/* Right: Analytics Dashboard (60%) */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Live Counters */}
                        <div className="grid grid-cols-2 gap-4">
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                            >
                                <GlassCard className="p-6 border-orange-400/20">
                                    <div className="flex items-center gap-3 mb-3">
                                        <DollarSign className="w-6 h-6 text-orange-400" />
                                        <span className="text-sm text-muted uppercase tracking-wider">Fees Paid</span>
                                    </div>
                                    <AnimatedCounter
                                        value={totalFees}
                                        prefix="$"
                                        className="text-4xl font-bold text-orange-400"
                                    />
                                    <div className="text-xs text-muted mt-2">{trades.length} trades executed</div>
                                </GlassCard>
                            </motion.div>

                            <motion.div
                                whileHover={{ scale: 1.02 }}
                            >
                                <GlassCard className="p-6 border-lime-400/20 relative overflow-hidden">
                                    <motion.div
                                        className="absolute inset-0 bg-lime-400/5"
                                        animate={{ opacity: [0.05, 0.1, 0.05] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                    />
                                    <div className="flex items-center gap-3 mb-3 relative z-10">
                                        <TrendingUp className="w-6 h-6 text-lime-400" />
                                        <span className="text-sm text-muted uppercase tracking-wider">Rebates Earned</span>
                                    </div>
                                    <AnimatedCounter
                                        value={totalRebates}
                                        prefix="$"
                                        className="text-4xl font-bold text-lime-400 relative z-10"
                                    />
                                    <div className="text-xs text-lime-400 mt-2 relative z-10">
                                        {totalFees > 0 ? `${((totalRebates / totalFees) * 100).toFixed(1)}% saved` : 'Start trading to earn'}
                                    </div>
                                </GlassCard>
                            </motion.div>
                        </div>

                        {/* Trade History */}
                        <GlassCard className="p-6 border-cyan-400/20">
                            <div className="flex items-center gap-3 mb-4">
                                <BarChart3 className="w-5 h-5 text-cyan-400" />
                                <h3 className="text-lg font-bold text-foreground">Recent Trades</h3>
                            </div>

                            {trades.length === 0 ? (
                                <div className="text-center py-12 h-[300px]">
                                    {/* <div className="text-6xl mb-4">📊</div> */}
                                    <p className="text-muted text-sm">No trades yet. Execute your first trade!</p>
                                </div>
                            ) : (
                                <div className="space-y-2 h-[300px] max-h-[300px] overflow-y-auto">
                                    <AnimatePresence>
                                        {trades.map((trade, index) => (
                                            <motion.div
                                                key={trade.id}
                                                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ duration: 0.3, delay: index * 0.05 }}
                                                className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/30 transition-all"
                                            >
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-3">
                                                        <ExchangeLogo slug={trade.exchange} className="w-8 h-8" />
                                                        <div>
                                                            <div className="font-semibold text-foreground">
                                                                ${trade.amount.toLocaleString()}
                                                            </div>
                                                            <div className="text-xs text-muted">
                                                                {EXCHANGES[trade.exchange].name}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-sm text-lime-400 font-semibold">
                                                            +${trade.rebate.toFixed(2)}
                                                        </div>
                                                        <div className="text-xs text-muted">
                                                            Fee: ${trade.fee.toFixed(2)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}
                        </GlassCard>

                        {/* Session Summary */}
                        <GlassCard className="p-4 border-lime-400/20">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-semibold text-foreground">Session Summary</span>
                                {trades.length > 0 && (
                                    <button
                                        onClick={resetSimulator}
                                        className="text-xs text-muted hover:text-foreground transition"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="text-center p-3 bg-orange-400/10 rounded-lg border border-orange-400/20">
                                    <div className="text-xs text-muted mb-1">Total Fees</div>
                                    <AnimatedCounter
                                        value={totalFees}
                                        prefix="$"
                                        className="text-xl font-bold text-orange-400"
                                    />
                                </div>
                                <div className="text-center p-3 bg-lime-400/10 rounded-lg border border-lime-400/20">
                                    <div className="text-xs text-muted mb-1">Total Rebates</div>
                                    <AnimatedCounter
                                        value={totalRebates}
                                        prefix="$"
                                        className="text-xl font-bold text-lime-400"
                                    />
                                </div>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </div>
        </section>
    );
}
