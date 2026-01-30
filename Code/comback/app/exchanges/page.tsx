'use client';

import { useState } from 'react';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { cn } from '@/lib/utils';
import { getExchangesByCategory, getTotalRebate, type ExchangeData } from '@/lib/data/exchanges';
import { ExternalLink, ChevronRight } from 'lucide-react';
import Link from 'next/link';

type CategoryFilter = 'all' | 'cex' | 'dex' | 'forex';


export default function ExchangesPage() {
    const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

    const exchanges = getExchangesByCategory(activeCategory);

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
                        <SectionTag>TRADING PLATFORMS</SectionTag>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                            Compare All{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                Exchanges
                            </span>
                        </h1>

                        <p className="text-xl sm:text-2xl text-muted leading-relaxed">
                            Find the best rebate rates across 7+ platforms. Get up to 50% of your trading fees back automatically.
                        </p>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto pt-4">
                            <GlassCard className="p-4 text-center">
                                <div className="text-3xl font-bold text-lime-400">{exchanges.length}+</div>
                                <div className="text-sm text-muted">Exchanges</div>
                            </GlassCard>
                            <GlassCard className="p-4 text-center">
                                <div className="text-3xl font-bold text-lime-400">50%</div>
                                <div className="text-sm text-muted">Max Rebate</div>
                            </GlassCard>
                            <GlassCard className="p-4 text-center">
                                <div className="text-3xl font-bold text-lime-400">10K+</div>
                                <div className="text-sm text-muted">Traders</div>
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
                                onClick={() => setActiveCategory(category)}
                                className={cn(
                                    'px-6 py-3 rounded-lg font-semibold transition-all',
                                    'border backdrop-blur-xl',
                                    activeCategory === category
                                        ? 'bg-lime-400/20 border-lime-400/60 text-lime-400'
                                        : 'bg-white/5 border-white/10 text-muted hover:border-lime-400/30'
                                )}
                            >
                                {category === 'all' ? 'All' : category.toUpperCase()}
                                {category === 'dex' || category === 'forex' ? ' (Soon)' : ''}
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
                                    No exchanges found in this category. Check back soon!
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
                        <div className="text-sm text-muted mb-1">Daily Rebate</div>
                        <div className="text-2xl font-bold">{(exchange.rebateRate * 100).toFixed(0)}%</div>
                    </div>
                    <div>
                        <div className="text-sm text-muted mb-1">Weekly Bonus</div>
                        <div className="text-2xl font-bold text-cyan-400">
                            {exchange.weeklyBonus > 0 ? `+${(exchange.weeklyBonus * 100).toFixed(0)}%` : '—'}
                        </div>
                    </div>
                    <div>
                        <div className="text-sm text-muted mb-1">Total Rebate</div>
                        <div className="text-2xl font-bold text-lime-400">
                            {(totalRebate * 100).toFixed(0)}%
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="md:col-span-3 flex flex-col sm:flex-row gap-2">
                    <Link href={`/exchanges/${exchange.slug}`} className="flex-1">
                        <Button variant="secondary" size="sm" className="w-full">
                            Details
                            <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                    <Button size="sm" className="flex-1 btn-neon-gradient">
                        Register
                        <ExternalLink className="w-4 h-4 ml-1" />
                    </Button>
                </div>
            </div>
        </GlassCard>
    );
}
