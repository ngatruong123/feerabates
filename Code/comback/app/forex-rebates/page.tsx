import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Shield, Zap } from 'lucide-react';
import Link from 'next/link';

export default function ForexRebatesPage() {
    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-24 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent overflow-hidden">
                {/* Background Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                    <span className="text-[120px] lg:text-[200px] font-black tracking-tighter">
                        FOREX
                    </span>
                </div>

                <div className="relative container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center space-y-6">
                        <SectionTag>FOREX TRADING</SectionTag>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                            Forex{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                Trading Rebates
                            </span>
                        </h1>

                        <p className="text-xl sm:text-2xl text-muted leading-relaxed max-w-3xl mx-auto">
                            Earn cashback on every forex trade. Get up to 40% of your spread back automatically.
                        </p>

                        {/* Coming Soon Badge */}
                        <Badge className="bg-purple-400/20 text-purple-400 border-purple-400/30 text-lg px-6 py-2">
                            Launching Q1 2026
                        </Badge>
                    </div>
                </div>
            </section>

            {/* Quick Stats (Projected) */}
            <section className="py-12">
                <div className="container mx-auto px-4">
                    <div className="grid sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
                        <GlassCard className="p-6 text-center">
                            <TrendingUp className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
                            <div className="text-3xl font-bold mb-1">2+</div>
                            <div className="text-sm text-muted">Forex Brokers</div>
                            <div className="text-xs text-muted mt-1">(Coming Soon)</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center border-lime-400/20">
                            <div className="w-10 h-10 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto mb-3">
                                <span className="text-xl font-bold text-lime-400">%</span>
                            </div>
                            <div className="text-3xl font-bold text-lime-400 mb-1">40%</div>
                            <div className="text-sm text-muted">Max Rebate</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Shield className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                            <div className="text-3xl font-bold mb-1">100%</div>
                            <div className="text-sm text-muted">Regulated Brokers</div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Coming Soon Brokers */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-4xl font-bold mb-4">
                                Supported Forex Brokers
                            </h2>
                            <p className="text-lg text-muted">
                                Launching partnerships with top-tier regulated brokers
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-6">
                            {/* Exness - Placeholder */}
                            <GlassCard className="p-8 opacity-60">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold">Exness</h3>
                                        <p className="text-sm text-muted">Global forex leader</p>
                                    </div>
                                    <Badge className="bg-purple-400/20 text-purple-400 border-purple-400/30">
                                        Coming Soon
                                    </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mt-6">
                                    <div className="text-center p-3 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">Rebate</div>
                                        <div className="text-xl font-bold">40%</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">Regulation</div>
                                        <div className="text-sm font-semibold">FCA, CySEC</div>
                                    </div>
                                </div>
                            </GlassCard>

                            {/* XM - Placeholder */}
                            <GlassCard className="p-8 opacity-60">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold">XM</h3>
                                        <p className="text-sm text-muted">Trusted forex broker</p>
                                    </div>
                                    <Badge className="bg-purple-400/20 text-purple-400 border-purple-400/30">
                                        Coming Soon
                                    </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mt-6">
                                    <div className="text-center p-3 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">Rebate</div>
                                        <div className="text-xl font-bold">35%</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">Regulation</div>
                                        <div className="text-sm font-semibold">ASIC, CySEC</div>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    </div>
                </div>
            </section>

            {/* What is Forex Rebate */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>EDUCATION</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                What is Forex{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    Rebate?
                                </span>
                            </h2>
                        </div>

                        <GlassCard className="p-8 space-y-6">
                            <p className="text-lg leading-relaxed">
                                A <strong className="text-lime-400">forex rebate</strong> is a cashback program that returns a portion of the spread or commission you pay on forex trades. Instead of the broker keeping 100% of the fees, you get a percentage back for every lot traded.
                            </p>

                            <div className="pt-6 border-t border-white/10">
                                <h3 className="text-xl font-bold mb-4">How It Works:</h3>
                                <div className="space-y-4">
                                    {[
                                        {
                                            title: 'Trade as Usual',
                                            description: 'Execute trades on your linked forex broker account'
                                        },
                                        {
                                            title: 'Automatic Tracking',
                                            description: 'FeeBack monitors your trading volume and calculates rebates'
                                        },
                                        {
                                            title: 'Get Cashback',
                                            description: 'Receive rebates automatically—no minimum volume needed'
                                        }
                                    ].map((step, i) => (
                                        <div key={i} className="flex gap-4">
                                            <div className="w-10 h-10 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                                {i + 1}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold mb-1">{step.title}</h4>
                                                <p className="text-sm text-muted">{step.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/10">
                                <h3 className="text-xl font-bold mb-4">Why Forex Rebates Matter:</h3>
                                <ul className="space-y-3">
                                    {[
                                        'Reduces overall trading costs significantly',
                                        'Works for scalpers and day traders',
                                        'Compatible with all trading strategies',
                                        'Transparent and automated payments'
                                    ].map((benefit, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <Zap className="w-5 h-5 text-lime-400 shrink-0 mt-0.5" />
                                            <span className="text-muted">{benefit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Notify Me CTA */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <GlassCard className="p-12 text-center border-purple-400/20">
                            <h2 className="text-4xl font-bold mb-4">
                                Get Notified When We Launch
                            </h2>
                            <p className="text-xl text-muted mb-8">
                                Be the first to know when forex rebates go live in Q1 2026
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/register">
                                    <Button size="lg" className="btn-neon-gradient w-full sm:w-auto">
                                        Sign Up for Updates
                                    </Button>
                                </Link>
                                <Link href="/crypto-rebates">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                                        Explore Crypto Rebates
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
