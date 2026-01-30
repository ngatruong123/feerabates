import { notFound } from 'next/navigation';
import { EXCHANGES, getTotalRebate } from '@/lib/data/exchanges';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { Copy, CheckCircle, ExternalLink, BookOpen } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export async function generateStaticParams() {
    return Object.keys(EXCHANGES).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const exchange = EXCHANGES[slug];

    if (!exchange) {
        return {
            title: 'Exchange Not Found | FeeBack',
        };
    }

    const totalRebate = getTotalRebate(exchange);

    return {
        title: `${exchange.name} ${(totalRebate * 100).toFixed(0)}% Rebate | FeeBack`,
        description: `${exchange.description} Get up to ${(totalRebate * 100).toFixed(0)}% cashback on trading fees. Use referral code: ${exchange.referralCode}`,
        openGraph: {
            title: `${exchange.name} Rebate Program`,
            description: `Earn ${(totalRebate * 100).toFixed(0)}% rebate on ${exchange.name} trading fees`,
        },
    };
}

export default async function ExchangeDetailPage({ params }: PageProps) {
    const { slug } = await params;
    const exchange = EXCHANGES[slug];

    if (!exchange) {
        notFound();
    }

    const totalRebate = getTotalRebate(exchange);

    return (
        <div className="min-h-screen">
            {/* Hero Card Section */}
            <section className="relative py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto space-y-8">
                        {/* Breadcrumb */}
                        <div className="flex items-center gap-2 text-sm text-muted">
                            <Link href="/exchanges" className="hover:text-lime-400 transition-colors">
                                Exchanges
                            </Link>
                            <span>/</span>
                            <span className="text-foreground">{exchange.name}</span>
                        </div>

                        {/* Hero Card */}
                        <GlassCard className="p-8 border-lime-400/20">
                            <div className="flex flex-col lg:flex-row gap-8 items-start">
                                {/* Logo + Info */}
                                <div className="flex items-center gap-6">
                                    <ExchangeLogo slug={exchange.slug} className="w-24 h-24 shrink-0" />
                                    <div className="space-y-2">
                                        <Badge className="bg-lime-400/20 text-lime-400 border-lime-400/30">
                                            Official Campaign
                                        </Badge>
                                        <h1 className="text-4xl font-bold">
                                            {exchange.name} {(totalRebate * 100).toFixed(0)}% Rebate
                                        </h1>
                                        <p className="text-lg text-muted">{exchange.description}</p>
                                    </div>
                                </div>

                                {/* Stats Grid */}
                                <div className="grid grid-cols-3 gap-4 lg:ml-auto">
                                    <div className="text-center p-4 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">Daily Rebate</div>
                                        <div className="text-2xl font-bold">
                                            {(exchange.rebateRate * 100).toFixed(0)}%
                                        </div>
                                    </div>
                                    <div className="text-center p-4 rounded-lg bg-white/5">
                                        <div className="text-sm text-muted mb-1">Weekly Bonus</div>
                                        <div className="text-2xl font-bold text-cyan-400">
                                            {exchange.weeklyBonus > 0 ? `+${(exchange.weeklyBonus * 100).toFixed(0)}%` : '—'}
                                        </div>
                                    </div>
                                    <div className="text-center p-4 rounded-lg bg-lime-400/10 border border-lime-400/30">
                                        <div className="text-sm text-muted mb-1">Total Rebate</div>
                                        <div className="text-2xl font-bold text-lime-400">
                                            {(totalRebate * 100).toFixed(0)}%
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Referral Code */}
                            <div className="mt-8 pt-8 border-t border-white/10">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div>
                                        <label className="text-sm text-muted mb-2 block">Referral Code</label>
                                        <div className="flex items-center gap-3">
                                            <code className="text-2xl font-mono font-bold text-lime-400 bg-black/40 px-4 py-2 rounded-lg">
                                                {exchange.referralCode}
                                            </code>
                                            <button className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/10 hover:border-lime-400/30">
                                                <Copy className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    <Button size="lg" className="btn-neon-gradient">
                                        Register Now
                                        <ExternalLink className="w-5 h-5 ml-2" />
                                    </Button>
                                </div>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <SectionTag>FEATURES</SectionTag>
                        <h2 className="text-4xl font-bold mb-8">
                            What Makes{' '}
                            <span className="text-gradient bg-gradient-to-r from-cyan-400 to-lime-400">
                                {exchange.name}
                            </span>{' '}
                            Special?
                        </h2>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {exchange.features.map((feature, index) => (
                                <GlassCard key={index} className="p-6 text-center">
                                    <CheckCircle className="w-8 h-8 text-lime-400 mx-auto mb-3" />
                                    <h3 className="font-semibold">{feature}</h3>
                                </GlassCard>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Getting Started Guide */}
            <section className="py-20 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <SectionTag>SETUP GUIDE</SectionTag>
                        <h2 className="text-4xl font-bold mb-8">
                            How to Get Started
                        </h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* New User Guide */}
                            <GlassCard className="p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Badge className="bg-cyan-400/20 text-cyan-400 border-cyan-400/30">
                                        New User
                                    </Badge>
                                    <h3 className="text-2xl font-bold">First Time?</h3>
                                </div>

                                <ol className="space-y-4">
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            1
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">Sign Up with FeeBack</h4>
                                            <p className="text-sm text-muted">Create your free account to track rebates</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            2
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">Register on {exchange.name}</h4>
                                            <p className="text-sm text-muted">Use our referral code: <code className="text-lime-400">{exchange.referralCode}</code></p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            3
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">Start Trading</h4>
                                            <p className="text-sm text-muted">Earn {(totalRebate * 100).toFixed(0)}% rebate automatically</p>
                                        </div>
                                    </li>
                                </ol>
                            </GlassCard>

                            {/* Existing User Guide */}
                            <GlassCard className="p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Badge className="bg-purple-400/20 text-purple-400 border-purple-400/30">
                                        Existing User
                                    </Badge>
                                    <h3 className="text-2xl font-bold">Already Trading?</h3>
                                </div>

                                <ol className="space-y-4">
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            1
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">Link Your Account</h4>
                                            <p className="text-sm text-muted">Connect your {exchange.name} UID to FeeBack</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            2
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">Update Referral Code</h4>
                                            <p className="text-sm text-muted">Change to our code in settings (if allowed)</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4">
                                        <div className="w-8 h-8 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-bold shrink-0">
                                            3
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">Auto-Track Rebates</h4>
                                            <p className="text-sm text-muted">All future trades earn {(totalRebate * 100).toFixed(0)}% back</p>
                                        </div>
                                    </li>
                                </ol>
                            </GlassCard>
                        </div>

                        <div className="mt-8 text-center">
                            <Button variant="secondary" size="lg">
                                <BookOpen className="w-5 h-5 mr-2" />
                                View Detailed Guide
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <GlassCard className="p-12 text-center border-lime-400/20">
                            <h2 className="text-4xl font-bold mb-4">
                                Ready to Start Earning?
                            </h2>
                            <p className="text-xl text-muted mb-8">
                                Join 10,000+ traders earning {(totalRebate * 100).toFixed(0)}% rebates on {exchange.name}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/register">
                                    <Button size="lg" className="btn-neon-gradient w-full sm:w-auto">
                                        Get Started Free
                                    </Button>
                                </Link>
                                <Link href="/exchanges">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                                        Compare Other Exchanges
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
