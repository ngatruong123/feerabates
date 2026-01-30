import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { getExchangesByCategory, getTotalRebate } from '@/lib/data/exchanges';
import { Coins, TrendingUp, Users, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function CryptoRebatesPage() {
    const cryptoExchanges = getExchangesByCategory('cex'); // CEX = Crypto exchanges
    const avgRebate = cryptoExchanges.reduce((sum, ex) => sum + getTotalRebate(ex), 0) / cryptoExchanges.length;

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-24 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent overflow-hidden">
                {/* Background Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                    <span className="text-[120px] lg:text-[200px] font-black tracking-tighter">
                        CRYPTO
                    </span>
                </div>

                <div className="relative container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center space-y-6">
                        <SectionTag>CRYPTO TRADING</SectionTag>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                            Crypto{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                Trading Rebates
                            </span>
                        </h1>

                        <p className="text-xl sm:text-2xl text-muted leading-relaxed max-w-3xl mx-auto">
                            Get up to 50% cashback on crypto trading fees. Earn on every spot and futures trade automatically.
                        </p>
                    </div>
                </div>
            </section>

            {/* Quick Stats */}
            <section className="py-12">
                <div className="container mx-auto px-4">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
                        <GlassCard className="p-6 text-center">
                            <Coins className="w-10 h-10 text-lime-400 mx-auto mb-3" />
                            <div className="text-3xl font-bold mb-1">{cryptoExchanges.length}</div>
                            <div className="text-sm text-muted">CEX Exchanges</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center border-lime-400/20">
                            <TrendingUp className="w-10 h-10 text-lime-400 mx-auto mb-3" />
                            <div className="text-3xl font-bold text-lime-400 mb-1">
                                {(avgRebate * 100).toFixed(0)}%
                            </div>
                            <div className="text-sm text-muted">Avg Rebate</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Users className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
                            <div className="text-3xl font-bold mb-1">8K+</div>
                            <div className="text-sm text-muted">Crypto Traders</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <div className="w-10 h-10 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto mb-3">
                                <span className="text-xl font-bold text-lime-400">$</span>
                            </div>
                            <div className="text-3xl font-bold mb-1">150K+</div>
                            <div className="text-sm text-muted">Paid Out</div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Exchanges Grid */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-4xl font-bold mb-4">
                                Available Crypto Exchanges
                            </h2>
                            <p className="text-lg text-muted">
                                Compare rebate rates and choose the best platform for your trading style
                            </p>
                        </div>

                        <div className="space-y-4">
                            {cryptoExchanges.map(exchange => (
                                <Link key={exchange.slug} href={`/exchanges/${exchange.slug}`}>
                                    <GlassCard className="p-6 hover:border-lime-400/30 transition-all group cursor-pointer">
                                        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                                            {/* Logo + Info */}
                                            <div className="flex items-center gap-4 flex-1">
                                                <ExchangeLogo slug={exchange.slug} className="w-16 h-16 shrink-0" />
                                                <div>
                                                    <h3 className="text-2xl font-bold group-hover:text-lime-400 transition-colors">
                                                        {exchange.name}
                                                    </h3>
                                                    <p className="text-muted">{exchange.description}</p>
                                                </div>
                                            </div>

                                            {/* Stats */}
                                            <div className="flex gap-8 items-center">
                                                <div className="text-center">
                                                    <div className="text-sm text-muted mb-1">Daily</div>
                                                    <div className="text-2xl font-bold">
                                                        {(exchange.rebateRate * 100).toFixed(0)}%
                                                    </div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-sm text-muted mb-1">Total</div>
                                                    <div className="text-2xl font-bold text-lime-400">
                                                        {(getTotalRebate(exchange) * 100).toFixed(0)}%
                                                    </div>
                                                </div>
                                                <ArrowRight className="w-6 h-6 text-muted group-hover:text-lime-400 transition-colors" />
                                            </div>
                                        </div>
                                    </GlassCard>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* What is Crypto Rebate */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>EDUCATION</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                What is Crypto Trading{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    Rebate?
                                </span>
                            </h2>
                        </div>

                        <GlassCard className="p-8 space-y-6">
                            <p className="text-lg leading-relaxed">
                                A <strong className="text-lime-400">crypto trading rebate</strong> is a percentage of your trading fees that gets returned to you automatically after each trade. When you trade on exchanges like Binance, OKX, or Bybit, you pay fees—but with FeeBack, you get a portion back.
                            </p>

                            <div className="grid sm:grid-cols-3 gap-4 py-6">
                                <div className="text-center p-4 rounded-lg bg-white/5">
                                    <div className="text-3xl font-bold text-cyan-400 mb-2">You Pay</div>
                                    <div className="text-xl">$10 Fee</div>
                                </div>
                                <div className="flex items-center justify-center">
                                    <ArrowRight className="w-8 h-8 text-lime-400" />
                                </div>
                                <div className="text-center p-4 rounded-lg bg-lime-400/10 border border-lime-400/30">
                                    <div className="text-3xl font-bold text-lime-400 mb-2">You Get</div>
                                    <div className="text-xl">$4.50 Back</div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/10">
                                <h3 className="text-xl font-bold mb-4">Benefits:</h3>
                                <ul className="space-y-3">
                                    {[
                                        '40-50% of trading fees returned automatically',
                                        'Works on spot, futures, and margin trading',
                                        'No minimum volume required',
                                        'Real-time tracking in your dashboard'
                                    ].map((benefit, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <div className="w-6 h-6 rounded-full bg-lime-400/20 flex items-center justify-center shrink-0 mt-0.5">
                                                <div className="w-2 h-2 rounded-full bg-lime-400" />
                                            </div>
                                            <span className="text-muted">{benefit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <GlassCard className="p-12 text-center border-lime-400/20">
                            <h2 className="text-4xl font-bold mb-4">
                                Start Earning Crypto Rebates Today
                            </h2>
                            <p className="text-xl text-muted mb-8">
                                Join 8,000+ crypto traders already saving on fees
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/register">
                                    <Button size="lg" className="btn-neon-gradient w-full sm:w-auto">
                                        Get Started Free
                                    </Button>
                                </Link>
                                <Link href="/exchanges">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                                        View All Exchanges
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
