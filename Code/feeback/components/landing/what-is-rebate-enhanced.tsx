'use client';

import { FadeIn } from '@/components/ui/animations';
import { GlassCard } from '@/components/ui/glass-card';
import { SectionTag } from '@/components/ui/section-tag';
import { Button } from '@/components/ui/button';
import { motion } from '@/lib/motion';
import { ArrowRight, TrendingUp, Shield, Zap, DollarSign, Check, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function WhatIsRebateEnhanced() {
    const t = useTranslations('landing.whatIsRebate');
    return (
        <section className="relative py-28 overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-lime-400/5 to-transparent" />
            <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-2xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-2xl" />

            <div className="container mx-auto px-4 relative z-10">
                {/* Header */}
                <FadeIn className="text-center mb-16">
                    <SectionTag variant="lime" className="mb-6">
                        {t('tag')}
                    </SectionTag>
                    <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
                        {t('title')} <span className="text-gradient">{t('titleHighlight')}</span>
                    </h2>
                    <p className="text-xl text-muted max-w-3xl mx-auto">
                        {t('subtitle')}
                    </p>
                </FadeIn>

                {/* Split Comparison: Trading WITHOUT vs WITH Rebates */}
                <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto mb-20">
                    {/* LEFT: Without Rebates */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                    >
                        <GlassCard className="p-8 border-red-400/20 relative overflow-hidden h-full">
                            {/* Red accent */}
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-400/50 to-transparent" />

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-full bg-red-400/10 flex items-center justify-center">
                                    <X className="w-6 h-6 text-red-400" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-red-400">{t('withoutTitle')}</h3>
                                    <p className="text-sm text-muted">{t('withoutSubtitle')}</p>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="p-4 bg-red-400/5 border border-red-400/20 rounded-lg">
                                    <div className="text-sm text-muted mb-1">{t('tradingVolume')}</div>
                                    <div className="text-3xl font-bold">$100,000</div>
                                </div>
                                <div className="p-4 bg-red-400/5 border border-red-400/20 rounded-lg">
                                    <div className="text-sm text-muted mb-1">{t('tradingFees')}</div>
                                    <div className="text-3xl font-bold text-red-400">-$100</div>
                                </div>
                                <div className="p-4 bg-red-400/10 border border-red-400/30 rounded-lg">
                                    <div className="text-sm text-muted mb-1">{t('yourRebate')}</div>
                                    <div className="text-3xl font-bold text-red-400">$0</div>
                                    <div className="text-xs text-red-400 mt-2">{t('noCashback')}</div>
                                </div>
                            </div>

                            <div className="text-center text-sm text-muted">
                                {t('loseAll')} <span className="text-red-400 font-bold">{t('loseAllHighlight')}</span> {t('loseAllEnd')}
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* RIGHT: With Rebates */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                    >
                        <GlassCard className="p-8 border-lime-400/30 relative overflow-hidden h-full">
                            {/* Lime accent with glow */}
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-lime-400 to-green-500" />
                            <div className="absolute -top-20 -right-20 w-40 h-40 bg-lime-400/20 rounded-full blur-2xl" />

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-full bg-lime-400/20 flex items-center justify-center">
                                    <Check className="w-6 h-6 text-lime-400" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-lime-400">{t('withTitle')}</h3>
                                    <p className="text-sm text-muted">{t('withSubtitle')}</p>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="p-4 bg-lime-400/5 border border-lime-400/20 rounded-lg">
                                    <div className="text-sm text-muted mb-1">Trading Volume</div>
                                    <div className="text-3xl font-bold">$100,000</div>
                                </div>
                                <div className="p-4 bg-orange-400/5 border border-orange-400/20 rounded-lg">
                                    <div className="text-sm text-muted mb-1">Trading Fees (0.1%)</div>
                                    <div className="text-3xl font-bold text-orange-400">-$100</div>
                                </div>
                                <motion.div
                                    className="p-4 bg-lime-400/10 border border-lime-400/30 rounded-lg relative"
                                    animate={{
                                        boxShadow: [
                                            '0 0 20px rgba(163, 255, 0, 0.1)',
                                            '0 0 40px rgba(163, 255, 0, 0.3)',
                                            '0 0 20px rgba(163, 255, 0, 0.1)'
                                        ]
                                    }}
                                    transition={{
                                        duration: 3,
                                        repeat: Infinity,
                                        ease: "easeInOut"
                                    }}
                                >
                                    <div className="text-sm text-muted mb-1">{t('yourRebateWithPercent')}</div>
                                    <div className="text-3xl font-bold text-lime-400">+$70</div>
                                    <div className="text-xs text-lime-400 mt-2">{t('autoPayout')}</div>
                                </motion.div>
                            </div>

                            <div className="text-center text-sm text-lime-400 font-semibold">
                                {t('savePercent')} <span className="text-2xl font-black">{t('savePercentHighlight')}</span> {t('savePercentEnd')}
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>

                {/* Key Benefits */}
                <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
                    {[
                        {
                            icon: TrendingUp,
                            title: t('cashbackTitle'),
                            description: t('cashbackDesc'),
                            gradient: 'from-lime-400 to-green-500'
                        },
                        {
                            icon: Shield,
                            title: t('transparentTitle'),
                            description: t('transparentDesc'),
                            gradient: 'from-cyan-400 to-blue-500'
                        },
                        {
                            icon: Zap,
                            title: t('instantTitle'),
                            description: t('instantDesc'),
                            gradient: 'from-purple-400 to-pink-500'
                        }
                    ].map((feature, index) => {
                        const Icon = feature.icon;
                        return (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <GlassCard className="p-6 text-center group hover:border-lime-400/40 transition-all h-full">
                                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} p-0.5 mx-auto mb-4`}>
                                        <div className="w-full h-full rounded-2xl bg-background flex items-center justify-center">
                                            <Icon className="w-8 h-8 text-lime-400" />
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                                    <p className="text-muted text-sm leading-relaxed">{feature.description}</p>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Stats Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto mb-12"
                >
                    {[
                        { label: t('averageRebate'), value: '45%', color: 'lime' },
                        { label: t('payoutTime'), value: '24h', color: 'cyan' },
                        { label: t('exchanges'), value: '15+', color: 'purple' },
                        { label: t('totalPaid'), value: '$8.1M', color: 'orange' }
                    ].map((stat) => (
                        <div key={stat.label} className={`text-center p-4 bg-${stat.color}-400/5 border border-${stat.color}-400/20 rounded-xl hover:border-${stat.color}-400/40 transition-all`}>
                            <div className={`text-3xl font-bold text-${stat.color}-400 mb-1`}>{stat.value}</div>
                            <div className="text-xs text-muted uppercase tracking-wider">{stat.label}</div>
                        </div>
                    ))}
                </motion.div>

                {/* CTA */}
                <div className="text-center">
                    <Button size="lg" className="btn-neon-gradient group text-lg px-8 py-6">
                        <DollarSign className="w-6 h-6 mr-2" />
                        {t('cta')}
                        <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <p className="text-sm text-muted mt-4">
                        {t('ctaNote')} <span className="text-lime-400 font-semibold">{t('ctaNoteHighlight')}</span> {t('ctaNoteEnd')}
                    </p>
                </div>
            </div>
        </section>
    );
}
