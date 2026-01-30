import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Target, Users, TrendingUp, CheckCircle, Heart, Zap, Award } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-24 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent overflow-hidden">
                {/* Background Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                    <span className="text-[120px] lg:text-[200px] font-black tracking-tighter">
                        ABOUT
                    </span>
                </div>

                <div className="relative container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center space-y-6">
                        <SectionTag>WHO WE ARE</SectionTag>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                            Making Trading{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                More Profitable
                            </span>
                        </h1>

                        <p className="text-xl sm:text-2xl text-muted leading-relaxed max-w-3xl mx-auto">
                            We believe every trader deserves to keep more of their profits. FeeBack was built to make that happen automatically, transparently, and effortlessly.
                        </p>
                    </div>
                </div>
            </section>

            {/* Trust Stats */}
            <section className="py-12">
                <div className="container mx-auto px-4">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
                        <GlassCard className="p-6 text-center border-lime-400/20">
                            <TrendingUp className="w-12 h-12 text-lime-400 mx-auto mb-3" />
                            <div className="text-4xl font-bold mb-1">$250K+</div>
                            <div className="text-sm text-muted">Rebates Paid Out</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Users className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
                            <div className="text-4xl font-bold mb-1">10K+</div>
                            <div className="text-sm text-muted">Active Traders</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Shield className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                            <div className="text-4xl font-bold mb-1">7</div>
                            <div className="text-sm text-muted">Partner Exchanges</div>
                        </GlassCard>

                        <GlassCard className="p-6 text-center">
                            <Award className="w-12 h-12 text-lime-400 mx-auto mb-3" />
                            <div className="text-4xl font-bold mb-1">50%</div>
                            <div className="text-sm text-muted">Max Rebate Rate</div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Our Story */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>OUR STORY</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                Born from{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    Personal Frustration
                                </span>
                            </h2>
                        </div>

                        <GlassCard className="p-8 space-y-6">
                            <p className="text-lg leading-relaxed text-muted">
                                FeeBack started in 2025 when our founder, a full-time crypto trader, realized he was paying over <strong className="text-lime-400">$15,000 per year</strong> in trading fees money that could have been reinvested or compounded.
                            </p>

                            <p className="text-lg leading-relaxed text-muted">
                                He discovered that exchanges offer rebate partnerships, but the process was fragmented, opaque, and required tracking multiple platforms manually. There had to be a better way.
                            </p>

                            <p className="text-lg leading-relaxed text-muted">
                                That's when FeeBack was born: a <strong className="text-cyan-400">single platform</strong> to automatically track, calculate, and distribute trading rebates across all major exchanges saving traders thousands without changing how they trade.
                            </p>

                            <div className="pt-6 border-t border-white/10">
                                <p className="text-lg font-semibold text-lime-400">
                                    Today, we've returned over $250,000 to traders worldwide. And we're just getting started.
                                </p>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Core Values */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>OUR VALUES</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                What We{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    Stand For
                                </span>
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Transparency */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-cyan-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Shield className="w-8 h-8 text-cyan-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">100% Transparency</h3>
                                <p className="text-muted">
                                    Every rebate calculation is visible in real-time. No hidden fees, no surprises just honest savings.
                                </p>
                            </GlassCard>

                            {/* Trader-First */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Target className="w-8 h-8 text-lime-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">Trader-First</h3>
                                <p className="text-muted">
                                    We exist to serve traders. Your success is our success, and we optimize every feature for your benefit.
                                </p>
                            </GlassCard>

                            {/* Trust */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-purple-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Heart className="w-8 h-8 text-purple-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">Built on Trust</h3>
                                <p className="text-muted">
                                    We never access your funds. We only track volume your security is our top priority.
                                </p>
                            </GlassCard>

                            {/* Innovation */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Zap className="w-8 h-8 text-lime-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">Continuous Innovation</h3>
                                <p className="text-muted">
                                    We're constantly improving new exchanges, better tracking, faster payouts. Your feedback drives our roadmap.
                                </p>
                            </GlassCard>

                            {/* Community */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-cyan-400/20 flex items-center justify-center mx-auto mb-4">
                                    <Users className="w-8 h-8 text-cyan-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">Community-Driven</h3>
                                <p className="text-muted">
                                    Our trader community shapes FeeBack. We listen, learn, and build what you need.
                                </p>
                            </GlassCard>

                            {/* No Gatekeeping */}
                            <GlassCard className="p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-purple-400/20 flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle className="w-8 h-8 text-purple-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">No Gatekeeping</h3>
                                <p className="text-muted">
                                    No minimum volumes, no hidden tiers. Every trader from beginners to pros gets full access.
                                </p>
                            </GlassCard>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Choose FeeBack */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <SectionTag>WHY FEEDBACK</SectionTag>
                            <h2 className="text-4xl font-bold mt-6 mb-4">
                                What Makes Us{' '}
                                <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                    Different
                                </span>
                            </h2>
                        </div>

                        <div className="space-y-6">
                            <GlassCard className="p-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-lime-400/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-lime-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">One Dashboard, All Exchanges</h3>
                                        <p className="text-muted">
                                            Track rebates from Binance, OKX, Bybit, and more in a single unified interface. No more juggling multiple platforms.
                                        </p>
                                    </div>
                                </div>
                            </GlassCard>

                            <GlassCard className="p-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-cyan-400/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-cyan-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">Real-Time Tracking</h3>
                                        <p className="text-muted">
                                            See your rebates update in real-time as you trade. Full transparency into every calculation.
                                        </p>
                                    </div>
                                </div>
                            </GlassCard>

                            <GlassCard className="p-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-purple-400/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-purple-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">Zero Setup Hassle</h3>
                                        <p className="text-muted">
                                            Link your exchange account in 2 minutes. No API keys, no complex configurations just a simple referral code.
                                        </p>
                                    </div>
                                </div>
                            </GlassCard>

                            <GlassCard className="p-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-lime-400/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-6 h-6 text-lime-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">Instant Withdrawals</h3>
                                        <p className="text-muted">
                                            Withdraw your rebates anytime, instantly. Your money, your control.
                                        </p>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <GlassCard className="p-12 text-center border-lime-400/20">
                            <h2 className="text-4xl font-bold mb-4">
                                Ready to Start Saving?
                            </h2>
                            <p className="text-xl text-muted mb-8">
                                Join 10,000+ traders who are already earning rebates on every trade
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/register">
                                    <Button size="lg" className="btn-neon-gradient w-full sm:w-auto">
                                        Get Started Free
                                    </Button>
                                </Link>
                                <Link href="/exchanges">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                                        View Exchanges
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
