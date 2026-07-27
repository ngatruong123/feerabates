'use client';

import { useState } from 'react';
import { SectionTag } from '@/components/ui/section-tag';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { FadeIn } from '@/components/ui/animations';
import { motion } from '@/lib/motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
    UserPlus,
    Link2,
    Wallet,
    ArrowRight,
    CheckCircle,
    ExternalLink,
    Copy,
    Check,
    Info,
    ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Supported exchanges with their specific guides
const EXCHANGES = [
    {
        id: 'binance',
        name: 'Binance',
        rebateRate: '20-30%',
        referralLink: 'https://www.binance.com/register?ref=TRADINGHEIST',
        hasTransfer: true,
        color: '#F0B90B'
    },
    {
        id: 'okx',
        name: 'OKX',
        rebateRate: '25-35%',
        referralLink: 'https://www.okx.com/join/TRADINGHEIST',
        hasTransfer: true,
        color: '#FFFFFF'
    },
    {
        id: 'bybit',
        name: 'Bybit',
        rebateRate: '30-40%',
        referralLink: 'https://www.bybit.com/register?affiliate_id=TRADINGHEIST',
        hasTransfer: true,
        color: '#F7A600'
    },
    {
        id: 'bitget',
        name: 'Bitget',
        rebateRate: '35-50%',
        referralLink: 'https://www.bitget.com/register?from=TRADINGHEIST',
        hasTransfer: false,
        color: '#00F0FF'
    },
    {
        id: 'mexc',
        name: 'MEXC',
        rebateRate: '40-50%',
        referralLink: 'https://www.mexc.com/register?inviteCode=TRADINGHEIST',
        hasTransfer: true,
        color: '#00B897'
    },
    {
        id: 'kucoin',
        name: 'KuCoin',
        rebateRate: '20-30%',
        referralLink: 'https://www.kucoin.com/ucenter/signup?rcode=TRADINGHEIST',
        hasTransfer: false,
        color: '#23AF91'
    },
    {
        id: 'bingx',
        name: 'BingX',
        rebateRate: '35-45%',
        referralLink: 'https://www.bingx.com/invite/TRADINGHEIST',
        hasTransfer: true,
        color: '#2354E6'
    },
];

export default function HowItWorksPage() {
    const t = useTranslations('howItWorks');
    const [selectedExchange, setSelectedExchange] = useState(EXCHANGES[0]);
    const [copied, setCopied] = useState(false);
    const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

    const handleCopy = async (text: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-20 bg-gradient-to-b from-transparent via-lime-400/5 to-transparent overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                    <span className="text-[100px] lg:text-[180px] font-black tracking-tighter">
                        HOW IT WORKS
                    </span>
                </div>

                <div className="relative container mx-auto px-4">
                    <div className="text-center space-y-6 max-w-4xl mx-auto">
                        <SectionTag>{t('tag')}</SectionTag>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                            {t('title')}{' '}
                            <span className="text-gradient bg-gradient-to-r from-lime-400 to-cyan-400">
                                {t('titleHighlight')}
                            </span>
                        </h1>

                        <p className="text-xl sm:text-2xl text-muted leading-relaxed max-w-3xl mx-auto">
                            {t('subtitle')}
                        </p>
                    </div>
                </div>
            </section>

            {/* 3 Steps Overview */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        {[
                            {
                                icon: UserPlus,
                                step: '01',
                                title: t('step1Title'),
                                desc: t('step1Desc'),
                                color: 'from-cyan-400 to-blue-500'
                            },
                            {
                                icon: Link2,
                                step: '02',
                                title: t('step2Title'),
                                desc: t('step2Desc'),
                                color: 'from-lime-400 to-green-500'
                            },
                            {
                                icon: Wallet,
                                step: '03',
                                title: t('step3Title'),
                                desc: t('step3Desc'),
                                color: 'from-purple-400 to-pink-500'
                            },
                        ].map((item, index) => (
                            <motion.div
                                key={item.step}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <GlassCard className="p-6 text-center h-full relative group hover:border-lime-400/40 transition-all">
                                    <div className="absolute -top-4 -right-2 w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center">
                                        <span className="text-2xl font-black text-white">{item.step}</span>
                                    </div>
                                    <div className={`w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br ${item.color} p-0.5`}>
                                        <div className="w-full h-full rounded-xl bg-background flex items-center justify-center group-hover:bg-transparent transition-all">
                                            <item.icon className="w-7 h-7 text-white" />
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                                    <p className="text-muted text-sm">{item.desc}</p>
                                </GlassCard>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Exchange-Specific Guides */}
            <section className="py-16 bg-gradient-to-b from-transparent via-purple-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <FadeIn className="text-center mb-12">
                        <SectionTag variant="cyan">{t('exchangeGuidesTag')}</SectionTag>
                        <h2 className="text-4xl font-bold mt-6 mb-4">{t('exchangeGuidesTitle')}</h2>
                        <p className="text-lg text-muted max-w-2xl mx-auto">{t('exchangeGuidesSubtitle')}</p>
                    </FadeIn>

                    <div className="max-w-5xl mx-auto">
                        {/* Exchange Selector Tabs */}
                        <div className="flex flex-wrap justify-center gap-3 mb-8">
                            {EXCHANGES.map((exchange) => (
                                <button
                                    key={exchange.id}
                                    onClick={() => setSelectedExchange(exchange)}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all",
                                        selectedExchange.id === exchange.id
                                            ? "border-lime-400/60 bg-lime-400/10"
                                            : "border-white/10 hover:border-white/30 bg-white/5"
                                    )}
                                >
                                    <ExchangeLogo slug={exchange.id} className="w-6 h-6" />
                                    <span className="font-medium">{exchange.name}</span>
                                </button>
                            ))}
                        </div>

                        {/* Selected Exchange Guide */}
                        <GlassCard className="p-8">
                            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
                                <ExchangeLogo slug={selectedExchange.id} className="w-16 h-16" />
                                <div>
                                    <h3 className="text-2xl font-bold">{selectedExchange.name}</h3>
                                    <p className="text-lime-400 font-semibold">
                                        {t('rebateUpTo')} {selectedExchange.rebateRate}
                                    </p>
                                </div>
                            </div>

                            {/* Two Options: New User or Existing User */}
                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Option 1: New User */}
                                <div className="p-6 rounded-xl bg-gradient-to-br from-lime-400/10 to-cyan-400/10 border border-lime-400/20">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-lg bg-lime-400/20 flex items-center justify-center">
                                            <UserPlus className="w-5 h-5 text-lime-400" />
                                        </div>
                                        <h4 className="text-lg font-bold">{t('newUserTitle')}</h4>
                                    </div>

                                    <p className="text-sm text-muted mb-4">{t('newUserDesc')}</p>

                                    <div className="space-y-3 mb-6">
                                        <div className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-lime-400 flex-shrink-0 mt-0.5" />
                                            <span className="text-sm">{t('newUserStep1')}</span>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-lime-400 flex-shrink-0 mt-0.5" />
                                            <span className="text-sm">{t('newUserStep2')}</span>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-lime-400 flex-shrink-0 mt-0.5" />
                                            <span className="text-sm">{t('newUserStep3')}</span>
                                        </div>
                                    </div>

                                    {/* Referral Link */}
                                    <div className="mb-4">
                                        <label className="text-xs text-muted mb-2 block">{t('referralLink')}</label>
                                        <div className="flex gap-2">
                                            <div className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm truncate font-mono">
                                                {selectedExchange.referralLink}
                                            </div>
                                            <button
                                                onClick={() => handleCopy(selectedExchange.referralLink)}
                                                className={cn(
                                                    "px-3 py-2 rounded-lg border transition-colors",
                                                    copied
                                                        ? "bg-lime-400/20 border-lime-400 text-lime-400"
                                                        : "border-white/10 hover:bg-white/10"
                                                )}
                                            >
                                                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    <a
                                        href={selectedExchange.referralLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                                    >
                                        {t('registerNow')}
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                </div>

                                {/* Option 2: Existing User */}
                                <div className="p-6 rounded-xl bg-gradient-to-br from-purple-400/10 to-pink-400/10 border border-purple-400/20">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-lg bg-purple-400/20 flex items-center justify-center">
                                            <Link2 className="w-5 h-5 text-purple-400" />
                                        </div>
                                        <h4 className="text-lg font-bold">{t('existingUserTitle')}</h4>
                                    </div>

                                    <p className="text-sm text-muted mb-4">{t('existingUserDesc')}</p>

                                    {selectedExchange.hasTransfer ? (
                                        <>
                                            <div className="space-y-3 mb-6">
                                                <div className="flex items-start gap-3">
                                                    <div className="w-6 h-6 rounded-full bg-purple-400/20 text-purple-400 flex items-center justify-center text-xs font-bold flex-shrink-0">1</div>
                                                    <span className="text-sm">{t('transferStep1', { exchange: selectedExchange.name })}</span>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <div className="w-6 h-6 rounded-full bg-purple-400/20 text-purple-400 flex items-center justify-center text-xs font-bold flex-shrink-0">2</div>
                                                    <span className="text-sm">{t('transferStep2')}</span>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <div className="w-6 h-6 rounded-full bg-purple-400/20 text-purple-400 flex items-center justify-center text-xs font-bold flex-shrink-0">3</div>
                                                    <span className="text-sm">{t('transferStep3')}</span>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <div className="w-6 h-6 rounded-full bg-purple-400/20 text-purple-400 flex items-center justify-center text-xs font-bold flex-shrink-0">4</div>
                                                    <span className="text-sm">{t('transferStep4')}</span>
                                                </div>
                                            </div>

                                            <div className="p-3 rounded-lg bg-purple-400/10 border border-purple-400/20 mb-4">
                                                <div className="flex items-start gap-2">
                                                    <Info className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                                                    <p className="text-xs text-purple-400">{t('transferNote')}</p>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="p-4 rounded-lg bg-yellow-400/10 border border-yellow-400/20 mb-4">
                                            <div className="flex items-start gap-2">
                                                <Info className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                                                <p className="text-sm text-yellow-400">
                                                    {t('noTransferNote', { exchange: selectedExchange.name })}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    <Link href="/signup">
                                        <Button variant="secondary" className="w-full">
                                            {t('connectAccount')}
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <FadeIn className="text-center mb-12">
                        <SectionTag variant="lime">{t('faqTag')}</SectionTag>
                        <h2 className="text-4xl font-bold mt-6 mb-4">{t('faqTitle')}</h2>
                    </FadeIn>

                    <div className="max-w-3xl mx-auto space-y-4">
                        {[
                            { q: t('faq1Q'), a: t('faq1A') },
                            { q: t('faq2Q'), a: t('faq2A') },
                            { q: t('faq3Q'), a: t('faq3A') },
                            { q: t('faq4Q'), a: t('faq4A') },
                            { q: t('faq5Q'), a: t('faq5A') },
                        ].map((faq, index) => (
                            <GlassCard
                                key={index}
                                className="overflow-hidden"
                            >
                                <button
                                    onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                                    className="w-full p-5 flex items-center justify-between text-left"
                                >
                                    <span className="font-semibold pr-4">{faq.q}</span>
                                    <ChevronDown className={cn(
                                        "w-5 h-5 text-muted transition-transform flex-shrink-0",
                                        expandedFaq === index && "rotate-180"
                                    )} />
                                </button>
                                {expandedFaq === index && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="px-5 pb-5"
                                    >
                                        <p className="text-muted leading-relaxed">{faq.a}</p>
                                    </motion.div>
                                )}
                            </GlassCard>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-gradient-to-b from-transparent via-lime-400/5 to-transparent">
                <div className="container mx-auto px-4">
                    <GlassCard className="max-w-4xl mx-auto p-12 text-center border-lime-400/20">
                        <h2 className="text-4xl font-bold mb-4">{t('ctaTitle')}</h2>
                        <p className="text-xl text-muted mb-8 max-w-2xl mx-auto">{t('ctaSubtitle')}</p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/signup">
                                <Button size="lg" className="btn-neon-gradient w-full sm:w-auto">
                                    {t('ctaButton1')}
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                            </Link>
                            <Link href="/exchanges">
                                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                                    {t('ctaButton2')}
                                </Button>
                            </Link>
                        </div>
                    </GlassCard>
                </div>
            </section>
        </div>
    );
}
