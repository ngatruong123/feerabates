'use client';

import { FadeIn } from '@/components/ui/animations';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { Badge } from '@/components/ui/badge';
import { EXCHANGES } from '@/lib/data/exchanges';
import { TrendingUp, CheckCircle, Shield } from 'lucide-react';
import { motion } from '@/lib/motion';

const TOP_EXCHANGES = ['binance', 'okx', 'bybit', 'kucoin'];

export function ExchangeShowcase() {
    return (
        <section className="relative py-28 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent overflow-hidden">
            {/* Background decorations */}
            <div className="absolute top-1/4 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />

            <div className="container mx-auto px-4 relative z-10">
                <FadeIn className="text-center mb-16">
                    <SectionTag variant="cyan" className="mb-6">
                        TOP EXCHANGES
                    </SectionTag>
                    <h2 className="text-5xl sm:text-6xl font-bold mb-6 tracking-tight">
                        Partnered with <span className="text-gradient">Leading Platforms</span>
                    </h2>
                    <p className="text-xl sm:text-2xl text-muted max-w-3xl mx-auto leading-relaxed">
                        Get rebates from the world's most trusted crypto exchanges
                    </p>
                </FadeIn>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                    {TOP_EXCHANGES.map((slug, index) => {
                        const exchange = EXCHANGES[slug];
                        return (
                            <motion.div
                                key={slug}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <GlassCard className="p-6 text-center hover:border-cyan-400/40 transition-all group">
                                    <div className="relative mb-4">
                                        <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <ExchangeLogo slug={slug} className="w-20 h-20 mx-auto relative z-10" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{exchange.name}</h3>
                                    <div className="flex items-center justify-center gap-2 mb-3">
                                        <TrendingUp className="w-4 h-4 text-lime-400" />
                                        <span className="text-2xl font-bold text-lime-400">
                                            {(exchange.rebateRate * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted">Rebate Rate</p>
                                    <div className="mt-4 space-y-2">
                                        <div className="flex items-center justify-center gap-2 text-xs text-muted">
                                            <CheckCircle className="w-3 h-3 text-emerald-400" />
                                            <span>Real-time tracking</span>
                                        </div>
                                        <div className="flex items-center justify-center gap-2 text-xs text-muted">
                                            <Shield className="w-3 h-3 text-cyan-400" />
                                            <span>Secure connection</span>
                                        </div>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
