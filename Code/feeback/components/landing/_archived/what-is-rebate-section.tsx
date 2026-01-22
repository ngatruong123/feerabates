'use client';

import { FadeIn } from '@/components/ui/animations';
import { Button } from '@/components/ui/button';
import { motion } from '@/lib/motion';
import { ArrowRight, TrendingUp, Shield, BarChart3 } from 'lucide-react';

const COMMITMENTS = [
    {
        icon: TrendingUp,
        title: 'Hoàn Phí Cao Nhất Thị Trường',
        subtitle: 'Lên Đến 70% Phí Giao Dịch'
    },
    {
        icon: Shield,
        title: 'Cam Kết Hoàn Lại 100%',
        subtitle: 'Phí Giao Dịch Cho Người Dùng'
    },
    {
        icon: BarChart3,
        title: 'Thống Kê Minh Bạch',
        subtitle: 'Trực Quan Thông Qua FeeBack App'
    }
];

export function WhatIsRebateSection() {
    return (
        <section className="relative py-28 overflow-hidden bg-gradient-to-b from-transparent via-lime-400/5 to-transparent">
            {/* Glow effects */}
            <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-7xl mx-auto">
                    {/* Left Column - Content */}
                    <FadeIn>
                        <div className="space-y-8">
                            {/* Header */}
                            <div>
                                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                                    Hoàn Phí Giao Dịch <br />
                                    <span className="text-gradient">Là Gì?</span>
                                </h2>
                                <div className="text-lg text-muted leading-relaxed space-y-4">
                                    <p>
                                        <span className="text-lime-400 font-semibold">Hoàn Phí Giao Dịch</span> là một chương trình dành cho Trader,
                                        giúp hoàn lại một phần chi phí giao dịch thông qua{' '}
                                        <span className="text-lime-400 font-semibold">đối tác giới thiệu (IB)</span> liên kết với các sàn.
                                    </p>
                                    <p>
                                        FeeBack cung cấp dịch vụ hoàn phí giao dịch tự động, minh bạch và tối ưu,
                                        giúp Trader nhận lại{' '}
                                        <span className="text-lime-400 font-semibold">lên tới 70% phí giao dịch</span>{' '}
                                        thông qua hoa hồng từ chương trình Affiliate của các sàn.
                                    </p>
                                </div>
                            </div>

                            {/* Commitments */}
                            <div className="space-y-4">
                                <p className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-4">
                                    Chúng Tôi Cam Kết:
                                </p>
                                {COMMITMENTS.map((item, index) => {
                                    const Icon = item.icon;
                                    return (
                                        <motion.div
                                            key={item.title}
                                            initial={{ opacity: 0, x: -20 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: index * 0.1 }}
                                            className="flex items-start gap-4 p-4 bg-white/5 border border-lime-400/20 rounded-xl hover:border-lime-400/40 hover:bg-lime-400/5 transition-all group"
                                        >
                                            <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-lime-400/10 flex items-center justify-center group-hover:bg-lime-400/20 transition-colors">
                                                <Icon className="w-6 h-6 text-lime-400" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-foreground mb-1">{item.title}</h4>
                                                <p className="text-sm text-muted">{item.subtitle}</p>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* CTA Button */}
                            <div>
                                <Button
                                    size="lg"
                                    className="btn-neon-gradient group"
                                >
                                    <ArrowRight className="w-5 h-5 mr-2 group-hover:translate-x-1 transition-transform" />
                                    Nhận Tư Vấn Hoàn Phí Ngay
                                </Button>
                            </div>
                        </div>
                    </FadeIn>

                    {/* Right Column - Diagram */}
                    <FadeIn delay={0.2}>
                        <div className="relative">
                            {/* Diagram Card */}
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
                                <h3 className="text-xl font-bold text-center mb-8 text-lime-400">
                                    HOW REBATE WORKS<br />AT FEEBACK
                                </h3>

                                {/* Circular Flow Diagram */}
                                <div className="relative aspect-square max-w-sm mx-auto">
                                    {/* Center - FeeBack Logo */}
                                    <motion.div
                                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
                                        animate={{
                                            scale: [1, 1.05, 1],
                                        }}
                                        transition={{
                                            duration: 2,
                                            repeat: Infinity,
                                            ease: "easeInOut"
                                        }}
                                    >
                                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-lime-400 to-green-500 flex items-center justify-center relative">
                                            <div className="absolute inset-0 bg-lime-400/20 rounded-2xl blur-xl" />
                                            <span className="text-3xl font-black text-black relative z-10">FB</span>
                                        </div>
                                        <div className="text-center mt-2">
                                            <div className="text-sm font-bold text-foreground">FeeBack</div>
                                            <div className="text-xs text-lime-400">Hub</div>
                                        </div>
                                    </motion.div>

                                    {/* Top - User (Trader) */}
                                    <motion.div
                                        className="absolute top-0 left-1/2 -translate-x-1/2"
                                        initial={{ opacity: 0, y: -20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                    >
                                        <div className="flex flex-col items-center">
                                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-cyan-400/30">
                                                U
                                            </div>
                                            <div className="text-center mt-2">
                                                <div className="text-sm font-semibold">You</div>
                                                <div className="text-xs text-muted">(Trader)</div>
                                            </div>
                                        </div>

                                        {/* Arrow: User → Exchange */}
                                        <motion.div
                                            className="absolute top-20 left-1/2 -translate-x-1/2"
                                            animate={{
                                                opacity: [0.5, 1, 0.5]
                                            }}
                                            transition={{
                                                duration: 2,
                                                repeat: Infinity,
                                                ease: "easeInOut"
                                            }}
                                        >
                                            <div className="flex flex-col items-center">
                                                <div className="text-lime-400 text-xs mb-1">Pay Fee</div>
                                                <ArrowRight className="w-6 h-6 text-lime-400 rotate-90" />
                                            </div>
                                        </motion.div>
                                    </motion.div>

                                    {/* Right - Exchange */}
                                    <motion.div
                                        className="absolute top-1/2 right-0 translate-x-4 -translate-y-1/2"
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.5 }}
                                    >
                                        <div className="flex flex-col items-center">
                                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-400 to-yellow-500 flex items-center justify-center text-3xl shadow-lg shadow-orange-400/30">
                                                ₿
                                            </div>
                                            <div className="text-center mt-2">
                                                <div className="text-sm font-semibold">Exchange</div>
                                                <div className="text-xs text-muted">Platform</div>
                                            </div>
                                        </div>

                                        {/* Arrow: Exchange → FeeBack */}
                                        <motion.div
                                            className="absolute top-1/2 -left-16 -translate-y-1/2"
                                            animate={{
                                                opacity: [0.5, 1, 0.5]
                                            }}
                                            transition={{
                                                duration: 2,
                                                repeat: Infinity,
                                                ease: "easeInOut",
                                                delay: 0.5
                                            }}
                                        >
                                            <div className="flex flex-col items-center">
                                                <div className="text-cyan-400 text-xs mb-1">Commission</div>
                                                <ArrowRight className="w-6 h-6 text-cyan-400 rotate-180" />
                                            </div>
                                        </motion.div>
                                    </motion.div>

                                    {/* Bottom - Return to User */}
                                    <motion.div
                                        className="absolute bottom-0 left-1/2 -translate-x-1/2"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.7 }}
                                    >
                                        {/* Arrow: FeeBack → User */}
                                        <motion.div
                                            className="mb-4 flex flex-col items-center"
                                            animate={{
                                                opacity: [0.5, 1, 0.5]
                                            }}
                                            transition={{
                                                duration: 2,
                                                repeat: Infinity,
                                                ease: "easeInOut",
                                                delay: 1
                                            }}
                                        >
                                            <ArrowRight className="w-6 h-6 text-lime-400 -rotate-90" />
                                            <div className="text-lime-400 text-xs mt-1 font-bold">70% Rebate!</div>
                                        </motion.div>

                                        <div className="flex items-center gap-3 bg-lime-400/10 border border-lime-400/30 rounded-xl p-3">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white font-bold text-xl">
                                                U
                                            </div>
                                            <div className="text-left">
                                                <div className="text-sm font-bold">You Receive</div>
                                                <div className="text-xs text-lime-400 font-bold">Up to 70% back</div>
                                            </div>
                                        </div>
                                    </motion.div>
                                </div>

                                {/* Note */}
                                <div className="mt-8 text-center text-xs text-muted space-y-1">
                                    <p className="flex items-center justify-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-lime-400" />
                                        Automatic rebates
                                    </p>
                                    <p className="flex items-center justify-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-cyan-400" />
                                        100% transparent
                                    </p>
                                    <p className="flex items-center justify-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-purple-400" />
                                        No hidden fees
                                    </p>
                                </div>
                            </div>

                            {/* Decorative glow */}
                            <div className="absolute -inset-4 bg-gradient-to-r from-lime-400/20 to-cyan-400/20 rounded-3xl blur-2xl -z-10 opacity-50" />
                        </div>
                    </FadeIn>
                </div>
            </div>
        </section>
    );
}
