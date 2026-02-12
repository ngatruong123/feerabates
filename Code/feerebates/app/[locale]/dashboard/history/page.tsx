'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';
import { Search, Download, ArrowUpRight, ArrowDownRight, Clock, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTrades, useWithdrawals } from '@/hooks/useApi';

export default function HistoryPage() {
    const t = useTranslations('dashboard.history');
    const [filter, setFilter] = useState<'all' | 'rebate' | 'withdrawal'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch real data from API
    const { data: tradesData, loading: tradesLoading, error: tradesError, refresh: refreshTrades } = useTrades();
    const { data: withdrawalsData, loading: withdrawalsLoading, error: withdrawalsError, refresh: refreshWithdrawals } = useWithdrawals();

    const loading = tradesLoading || withdrawalsLoading;
    const error = tradesError || withdrawalsError;

    const refresh = () => {
        refreshTrades();
        refreshWithdrawals();
    };

    // Combine trades and withdrawals into transactions
    const transactions = useMemo(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const trades = ((tradesData || []) as any[]).map((trade) => ({
            id: trade.id,
            type: 'rebate' as const,
            exchange: trade.exchange?.exchange_name || 'Unknown',
            amount: trade.rebate?.rebate_amount || 0,
            status: trade.rebate?.rebate_status === 'settled' ? 'completed' :
                trade.rebate?.rebate_status === 'pending' ? 'pending' : 'processing',
            date: trade.executed_at || trade.created_at,
            description: `Trade rebate - ${trade.symbol || 'Trading'}`,
        }));

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const withdrawals = ((withdrawalsData || []) as any[]).map((w) => ({
            id: w.id,
            type: 'withdrawal' as const,
            exchange: '-',
            amount: -w.amount,
            status: w.status === 'completed' ? 'completed' :
                w.status === 'rejected' ? 'rejected' : 'processing',
            date: w.requested_at || w.created_at,
            description: `Withdrawal to ${w.wallet_network || 'USDT'}`,
        }));

        return [...trades, ...withdrawals].sort((a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
        );
    }, [tradesData, withdrawalsData]);

    const filteredTransactions = useMemo(() => {
        return transactions.filter(txn => {
            if (filter !== 'all' && txn.type !== filter) return false;
            if (searchQuery && !txn.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            return true;
        });
    }, [filter, searchQuery, transactions]);

    const stats = useMemo(() => ({
        totalRebates: transactions.filter(t => t.type === 'rebate').reduce((sum, t) => sum + t.amount, 0),
        totalWithdrawals: Math.abs(transactions.filter(t => t.type === 'withdrawal').reduce((sum, t) => sum + t.amount, 0)),
        pendingCount: transactions.filter(t => t.status === 'pending' || t.status === 'processing').length,
    }), [transactions]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Loading state
    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-lime-400" />
                        <p className="text-muted">Loading history...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    // Error state
    if (error) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center">
                        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
                        <p className="text-red-400 mb-4">{error}</p>
                        <button
                            onClick={refresh}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Retry
                        </button>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Page Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
                        <p className="text-muted">{t('subtitle')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={refresh}
                            className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                            title="Refresh"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                            <Download className="w-4 h-4" />
                            {t('export')}
                        </button>
                    </div>
                </div>

                {/* Stats Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-5 rounded-xl bg-gradient-to-br from-lime-400/10 to-lime-400/5 border border-lime-400/20">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-lime-400/20 flex items-center justify-center">
                                <ArrowDownRight className="w-5 h-5 text-lime-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.totalRebates')}</p>
                                <p className="text-2xl font-bold text-lime-400">${stats.totalRebates.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center">
                                <ArrowUpRight className="w-5 h-5 text-cyan-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.totalWithdrawals')}</p>
                                <p className="text-2xl font-bold">${stats.totalWithdrawals.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-yellow-400/10 flex items-center justify-center">
                                <Clock className="w-5 h-5 text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.pending')}</p>
                                <p className="text-2xl font-bold">{stats.pendingCount}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={t('searchPlaceholder')}
                            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                        />
                    </div>
                    <div className="flex gap-2">
                        {(['all', 'rebate', 'withdrawal'] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={cn(
                                    "px-4 py-2.5 rounded-lg border transition-colors",
                                    filter === f
                                        ? "bg-lime-400/10 border-lime-400/30 text-lime-400"
                                        : "bg-white/5 border-white/10 hover:bg-white/10"
                                )}
                            >
                                {t(`filter.${f}`)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-4 px-6 text-sm font-medium text-muted">{t('table.type')}</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-muted">{t('table.description')}</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-muted">{t('table.exchange')}</th>
                                    <th className="text-right py-4 px-6 text-sm font-medium text-muted">{t('table.amount')}</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-muted">{t('table.status')}</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-muted">{t('table.date')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTransactions.map((txn) => (
                                    <tr key={txn.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="py-4 px-6">
                                            <div className={cn(
                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                                                txn.type === 'rebate'
                                                    ? "bg-lime-400/10 text-lime-400"
                                                    : "bg-cyan-400/10 text-cyan-400"
                                            )}>
                                                {txn.type === 'rebate' ? (
                                                    <ArrowDownRight className="w-3 h-3" />
                                                ) : (
                                                    <ArrowUpRight className="w-3 h-3" />
                                                )}
                                                {t(`type.${txn.type}`)}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-sm">{txn.description}</td>
                                        <td className="py-4 px-6 text-sm text-muted">{txn.exchange}</td>
                                        <td className={cn(
                                            "py-4 px-6 text-sm text-right font-semibold",
                                            txn.amount > 0 ? "text-lime-400" : "text-white"
                                        )}>
                                            {txn.amount > 0 ? '+' : ''}{txn.amount.toFixed(2)} USDT
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={cn(
                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                                                txn.status === 'completed' && "bg-green-400/10 text-green-400",
                                                txn.status === 'pending' && "bg-yellow-400/10 text-yellow-400",
                                                txn.status === 'processing' && "bg-blue-400/10 text-blue-400"
                                            )}>
                                                {t(`status.${txn.status}`)}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-muted">{formatDate(txn.date)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredTransactions.length === 0 && (
                        <div className="text-center py-12 text-muted">
                            {transactions.length === 0 ? 'No transactions yet' : t('noResults')}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
