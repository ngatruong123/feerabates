'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '@/components/admin';
import {
    BarChart3, ArrowLeft, Loader2, AlertCircle, Download,
    Users, TrendingUp, DollarSign, ArrowUpRight, Building2
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import * as api from '@/lib/api';

interface ReportData {
    period: number;
    summary: {
        total_users: number;
        active_connections: number;
        new_signups: number;
        total_trades: number;
        total_fees: number;
        total_rebates: number;
        confirmed_rebates: number;
        total_withdrawn: number;
        pending_withdrawals: number;
    };
    charts: {
        user_signups: { date: string; count: number }[];
        trades: { date: string; count: number; volume: number }[];
        withdrawals: { date: string; amount: number }[];
        fees_by_exchange: { exchange: string; amount: number }[];
    };
}

export default function AdminReportsPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<ReportData | null>(null);
    const [period, setPeriod] = useState(30);

    const fetchReports = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getAdminReports(period);
            if (res.error) throw new Error(res.error);
            setData(res);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load reports');
        } finally {
            setLoading(false);
        }
    }, [period]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const getMaxValue = (arr: number[]) => Math.max(...arr, 1);

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/admin"
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold flex items-center gap-2">
                                <BarChart3 className="w-6 h-6 text-orange-400" />
                                Reports & Analytics
                            </h1>
                            <p className="text-muted text-sm">Platform performance overview</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <select
                            value={period}
                            onChange={(e) => setPeriod(Number(e.target.value))}
                            className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-orange-400/50 outline-none"
                        >
                            <option value="7">Last 7 days</option>
                            <option value="30">Last 30 days</option>
                            <option value="90">Last 90 days</option>
                        </select>
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 transition-colors">
                            <Download className="w-4 h-4" />
                            Export
                        </button>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <span className="text-red-400">{error}</span>
                    </div>
                )}

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-orange-400" />
                    </div>
                ) : data && (
                    <>
                        {/* Summary Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <Users className="w-5 h-5 text-blue-400" />
                                    <span className="text-sm text-muted">New Signups</span>
                                </div>
                                <p className="text-3xl font-bold">{data.summary.new_signups}</p>
                                <p className="text-sm text-muted mt-1">
                                    Total: {data.summary.total_users} users
                                </p>
                            </div>
                            <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/20 to-lime-500/20 border border-green-500/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <TrendingUp className="w-5 h-5 text-green-400" />
                                    <span className="text-sm text-muted">Total Trades</span>
                                </div>
                                <p className="text-3xl font-bold">{data.summary.total_trades}</p>
                                <p className="text-sm text-muted mt-1">
                                    Fees: ${data.summary.total_fees.toFixed(2)}
                                </p>
                            </div>
                            <div className="p-4 rounded-xl bg-gradient-to-br from-lime-500/20 to-yellow-500/20 border border-lime-500/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <DollarSign className="w-5 h-5 text-lime-400" />
                                    <span className="text-sm text-muted">Total Rebates</span>
                                </div>
                                <p className="text-3xl font-bold">${data.summary.total_rebates.toFixed(2)}</p>
                                <p className="text-sm text-muted mt-1">
                                    Confirmed: ${data.summary.confirmed_rebates.toFixed(2)}
                                </p>
                            </div>
                            <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <ArrowUpRight className="w-5 h-5 text-orange-400" />
                                    <span className="text-sm text-muted">Withdrawn</span>
                                </div>
                                <p className="text-3xl font-bold">${data.summary.total_withdrawn.toFixed(2)}</p>
                                <p className="text-sm text-muted mt-1">
                                    Pending: ${data.summary.pending_withdrawals.toFixed(2)}
                                </p>
                            </div>
                        </div>

                        {/* Charts */}
                        <div className="grid grid-cols-2 gap-6">
                            {/* User Signups Chart */}
                            <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                                <h3 className="font-bold mb-4 flex items-center gap-2">
                                    <Users className="w-5 h-5 text-blue-400" />
                                    User Signups
                                </h3>
                                {data.charts.user_signups.length === 0 ? (
                                    <p className="text-muted text-center py-8">No signups in this period</p>
                                ) : (
                                    <div className="h-40 flex items-end gap-1">
                                        {data.charts.user_signups.map((d, i) => {
                                            const max = getMaxValue(data.charts.user_signups.map(x => x.count));
                                            const height = (d.count / max) * 100;
                                            return (
                                                <div
                                                    key={i}
                                                    className="flex-1 bg-blue-400/50 hover:bg-blue-400 transition-colors rounded-t"
                                                    style={{ height: `${height}%`, minHeight: d.count > 0 ? '4px' : '0' }}
                                                    title={`${d.date}: ${d.count} signups`}
                                                />
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Trades Chart */}
                            <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                                <h3 className="font-bold mb-4 flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-green-400" />
                                    Daily Trades
                                </h3>
                                {data.charts.trades.length === 0 ? (
                                    <p className="text-muted text-center py-8">No trades in this period</p>
                                ) : (
                                    <div className="h-40 flex items-end gap-1">
                                        {data.charts.trades.map((d, i) => {
                                            const max = getMaxValue(data.charts.trades.map(x => x.count));
                                            const height = (d.count / max) * 100;
                                            return (
                                                <div
                                                    key={i}
                                                    className="flex-1 bg-green-400/50 hover:bg-green-400 transition-colors rounded-t"
                                                    style={{ height: `${height}%`, minHeight: d.count > 0 ? '4px' : '0' }}
                                                    title={`${d.date}: ${d.count} trades, $${d.volume.toFixed(2)} fees`}
                                                />
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Withdrawals Chart */}
                            <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                                <h3 className="font-bold mb-4 flex items-center gap-2">
                                    <ArrowUpRight className="w-5 h-5 text-orange-400" />
                                    Daily Withdrawals
                                </h3>
                                {data.charts.withdrawals.length === 0 ? (
                                    <p className="text-muted text-center py-8">No withdrawals in this period</p>
                                ) : (
                                    <div className="h-40 flex items-end gap-1">
                                        {data.charts.withdrawals.map((d, i) => {
                                            const max = getMaxValue(data.charts.withdrawals.map(x => x.amount));
                                            const height = (d.amount / max) * 100;
                                            return (
                                                <div
                                                    key={i}
                                                    className="flex-1 bg-orange-400/50 hover:bg-orange-400 transition-colors rounded-t"
                                                    style={{ height: `${height}%`, minHeight: d.amount > 0 ? '4px' : '0' }}
                                                    title={`${d.date}: $${d.amount.toFixed(2)}`}
                                                />
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Fees by Exchange */}
                            <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                                <h3 className="font-bold mb-4 flex items-center gap-2">
                                    <Building2 className="w-5 h-5 text-lime-400" />
                                    Fees by Exchange
                                </h3>
                                {data.charts.fees_by_exchange.length === 0 ? (
                                    <p className="text-muted text-center py-8">No exchange data</p>
                                ) : (
                                    <div className="space-y-3">
                                        {data.charts.fees_by_exchange.sort((a, b) => b.amount - a.amount).map((ex, i) => {
                                            const max = getMaxValue(data.charts.fees_by_exchange.map(x => x.amount));
                                            const width = (ex.amount / max) * 100;
                                            return (
                                                <div key={i}>
                                                    <div className="flex justify-between text-sm mb-1">
                                                        <span className="capitalize">{ex.exchange}</span>
                                                        <span className="text-lime-400">${ex.amount.toFixed(2)}</span>
                                                    </div>
                                                    <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-lime-500 to-green-500 rounded-full"
                                                            style={{ width: `${width}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AdminLayout>
    );
}
