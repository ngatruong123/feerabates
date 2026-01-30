'use client';

import { AnimatedCounter } from '@/components/ui/animated-counter';
import { StatPill } from '@/components/ui/stat-pill';
import { TrendingUp, Users, DollarSign, Zap } from 'lucide-react';
import { motion } from '@/lib/motion';

const STATS = [
    { icon: Users, label: 'Active Traders', value: 10247, suffix: '+', color: 'cyan' },
    { icon: DollarSign, label: 'Total Rebates Paid', value: 2847392, prefix: '$', color: 'lime' },
    { icon: TrendingUp, label: 'Exchanges Supported', value: 12, suffix: '+', color: 'purple' },
    { icon: Zap, label: 'Avg Response Time', value: 2, suffix: 's', color: 'orange' }
];

export function PlatformStatsSection() {
    return (
        <section className="relative py-20 overflow-hidden">
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 via-lime-400/5 to-purple-400/5" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,oklch(65%_0.20_200/0.08),transparent_70%)]" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
                    {STATS.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <StatPill
                                    icon={<Icon className="w-4 h-4" />}
                                    label={stat.label}
                                    value={(stat.prefix || '') + stat.value.toLocaleString() + (stat.suffix || '')}
                                />
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
