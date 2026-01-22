'use client';

export function AnalyticsMockup() {
    return (
        <div className="p-6 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Fee Analytics</h3>
                <div className="text-xs text-muted bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                    Last 30 Days
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-2 gap-4">
                {/* Donut Chart */}
                <div className="rounded-xl bg-gradient-to-br from-white/[0.03] to-transparent p-4 border border-white/10">
                    <div className="text-xs text-muted mb-3">Fees by Exchange</div>
                    <div className="flex items-center justify-center h-32 relative">
                        <svg className="w-28 h-28" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="35" fill="none" stroke="#fbbf24" strokeWidth="12" strokeDasharray="65 165" transform="rotate(-90 50 50)" />
                            <circle cx="50" cy="50" r="35" fill="none" stroke="#8b5cf6" strokeWidth="12" strokeDasharray="50 165" strokeDashoffset="-65" transform="rotate(-90 50 50)" />
                            <circle cx="50" cy="50" r="35" fill="none" stroke="#f97316" strokeWidth="12" strokeDasharray="35 165" strokeDashoffset="-115" transform="rotate(-90 50 50)" />
                        </svg>
                        <div className="absolute text-center">
                            <div className="text-xs text-muted">Total</div>
                            <div className="text-sm font-bold text-foreground">$1.2K</div>
                        </div>
                    </div>
                    <div className="mt-3 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-yellow-400" />
                                <span className="text-muted">Binance</span>
                            </div>
                            <span className="text-foreground font-medium">45%</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-purple-500" />
                                <span className="text-muted">OKX</span>
                            </div>
                            <span className="text-foreground font-medium">35%</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-orange-500" />
                                <span className="text-muted">Bybit</span>
                            </div>
                            <span className="text-foreground font-medium">20%</span>
                        </div>
                    </div>
                </div>

                {/* Bar Chart */}
                <div className="rounded-xl bg-gradient-to-br from-white/[0.03] to-transparent p-4 border border-white/10">
                    <div className="text-xs text-muted mb-3">Fees vs Rebates</div>
                    <div className="flex items-end justify-between h-32 gap-1.5 px-2">
                        {[
                            { fee: 60, rebate: 40 },
                            { fee: 80, rebate: 55 },
                            { fee: 50, rebate: 35 },
                            { fee: 90, rebate: 60 },
                            { fee: 70, rebate: 48 }
                        ].map((data, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end">
                                <div
                                    className="w-full bg-gradient-to-t from-red-500/40 to-red-500/20 rounded-t"
                                    style={{ height: `${data.fee}%` }}
                                />
                                <div
                                    className="w-full bg-gradient-to-t from-emerald-500/40 to-emerald-500/20 rounded-t"
                                    style={{ height: `${data.rebate}%` }}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="mt-3 flex gap-3 text-xs justify-center">
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded bg-red-500/40" />
                            <span className="text-muted">Fees</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded bg-emerald-500/40" />
                            <span className="text-muted">Rebates</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-white/[0.02] p-3 border border-white/5 text-center">
                    <div className="text-xs text-muted mb-1">Avg Rebate Rate</div>
                    <div className="text-lg font-bold text-cyan-400">42.5%</div>
                </div>
                <div className="rounded-lg bg-white/[0.02] p-3 border border-white/5 text-center">
                    <div className="text-xs text-muted mb-1">Total Saved</div>
                    <div className="text-lg font-bold text-emerald-400">$512</div>
                </div>
                <div className="rounded-lg bg-white/[0.02] p-3 border border-white/5 text-center">
                    <div className="text-xs text-muted mb-1">Trades</div>
                    <div className="text-lg font-bold text-foreground">1,247</div>
                </div>
            </div>
        </div>
    );
}
