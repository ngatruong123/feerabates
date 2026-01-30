'use client';

import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { TrendingUp, ArrowUpRight } from 'lucide-react';

export function DashboardMockup() {
    return (
        <div className="space-y-4 p-6">
            {/* KPI Cards Row */}
            <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 p-4 border border-cyan-500/20">
                    <div className="text-xs text-cyan-400 mb-1 font-medium">Total Rebates</div>
                    <div className="text-2xl font-bold text-foreground">$2,847.50</div>
                    <div className="text-xs text-emerald-400 flex items-center gap-1 mt-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>+12.5%</span>
                    </div>
                </div>

                <div className="rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-4 border border-emerald-500/20">
                    <div className="text-xs text-emerald-400 mb-1 font-medium">This Month</div>
                    <div className="text-2xl font-bold text-foreground">$386.20</div>
                    <div className="text-xs text-muted mt-1">7 exchanges</div>
                </div>

                <div className="rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-500/5 p-4 border border-purple-500/20">
                    <div className="text-xs text-purple-400 mb-1 font-medium">Active</div>
                    <div className="text-2xl font-bold text-foreground">3</div>
                    <div className="text-xs text-muted mt-1">Exchanges</div>
                </div>
            </div>

            {/* Chart Area */}
            <div className="rounded-xl bg-gradient-to-b from-white/[0.03] to-transparent p-4 border border-white/10 h-40 relative overflow-hidden">
                <div className="text-xs text-muted mb-2">Rebate Growth (Last 30 Days)</div>
                {/* Simple line chart visualization */}
                <svg className="w-full h-32" viewBox="0 0 400 120" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#5dd4dd" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="#5dd4dd" stopOpacity="0.05" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M 0 100 L 50 80 L 100 90 L 150 60 L 200 70 L 250 40 L 300 50 L 350 20 L 400 30 L 400 120 L 0 120 Z"
                        fill="url(#chartGradient)"
                    />
                    <path
                        d="M 0 100 L 50 80 L 100 90 L 150 60 L 200 70 L 250 40 L 300 50 L 350 20 L 400 30"
                        stroke="#5dd4dd"
                        strokeWidth="2"
                        fill="none"
                    />
                </svg>
            </div>

            {/* Recent Transactions */}
            <div className="space-y-2">
                <div className="text-xs text-muted mb-2">Recent Rebates</div>
                {[
                    { exchange: 'Binance', amount: '$12.50', time: '2h ago', color: 'text-yellow-400' },
                    { exchange: 'OKX', amount: '$8.30', time: '5h ago', color: 'text-gray-300' },
                    { exchange: 'Bybit', amount: '$15.20', time: '1d ago', color: 'text-orange-400' }
                ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/[0.02] border border-white/5">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${item.color.replace('text-', 'bg-')}`} />
                            <span className="text-sm text-foreground">{item.exchange}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-emerald-400">{item.amount}</span>
                            <span className="text-xs text-muted">{item.time}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
