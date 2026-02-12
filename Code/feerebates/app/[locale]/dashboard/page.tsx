'use client';

import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';
import { useDashboard } from '@/hooks/useApi';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

interface DashboardData {
    wallet?: {
        total_earned?: number;
        pending?: number;
        available?: number;
    };
    stats?: {
        connected_exchanges?: number;
        monthly_volume?: number;
        monthly_trades?: number;
    };
    profile?: {
        full_name?: string;
        tier?: string;
        tier_boost?: number;
    };
}

export default function DashboardPage() {
    const t = useTranslations('dashboard');
    const { isAuthenticated: _isAuthenticated, isLoading: authLoading } = useAuth();
    const { data, loading, error, refresh } = useDashboard();

    // Show loading state
    if (authLoading || loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-lime-400" />
                        <p className="text-muted">Loading dashboard...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    // Show error state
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

    // Extract data from API response with typed interface
    const dashboardData = data as DashboardData | null;
    const stats = {
        totalRebate: dashboardData?.wallet?.total_earned || 0,
        pendingRebate: dashboardData?.wallet?.pending || 0,
        available: dashboardData?.wallet?.available || 0,
        connectedExchanges: dashboardData?.stats?.connected_exchanges || 0,
        monthlyVolume: dashboardData?.stats?.monthly_volume || 0,
        monthlyTrades: dashboardData?.stats?.monthly_trades || 0,
    };

    const profile = dashboardData?.profile;

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Welcome Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">
                            {t('header.welcome')}{profile?.full_name ? `, ${profile.full_name}` : ''} 👋
                        </h1>
                        <p className="text-muted">
                            {t('header.subtitle')}
                        </p>
                    </div>
                    <button
                        onClick={refresh}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                        title="Refresh data"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Total Earned */}
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-lime-400/10 to-lime-400/5 border border-lime-400/20">
                        <p className="text-sm text-muted mb-1">{t('stats.totalRebate')}</p>
                        <p className="text-3xl font-bold text-lime-400">${stats.totalRebate.toFixed(2)}</p>
                        <p className="text-xs text-muted mt-2">All time earnings</p>
                    </div>

                    {/* Available Balance */}
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-cyan-400/10 to-cyan-400/5 border border-cyan-400/20">
                        <p className="text-sm text-muted mb-1">Available</p>
                        <p className="text-3xl font-bold text-cyan-400">${stats.available.toFixed(2)}</p>
                        <p className="text-xs text-muted mt-2">Ready to withdraw</p>
                    </div>

                    {/* Pending */}
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-sm text-muted mb-1">{t('stats.pending')}</p>
                        <p className="text-3xl font-bold text-yellow-400">${stats.pendingRebate.toFixed(2)}</p>
                        <p className="text-xs text-muted mt-2">Processing</p>
                    </div>

                    {/* Connected Exchanges */}
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-sm text-muted mb-1">{t('stats.exchanges')}</p>
                        <p className="text-3xl font-bold">{stats.connectedExchanges}</p>
                        <p className="text-xs text-muted mt-2">{t('stats.exchangesDesc')}</p>
                    </div>
                </div>

                {/* Monthly Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-sm text-muted mb-1">Monthly Volume</p>
                        <p className="text-2xl font-bold">${stats.monthlyVolume.toLocaleString()}</p>
                    </div>
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-sm text-muted mb-1">Monthly Trades</p>
                        <p className="text-2xl font-bold">{stats.monthlyTrades}</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <a
                        href="/dashboard/accounts"
                        className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-lime-400/30 hover:bg-white/10 transition-all group text-center"
                    >
                        <div className="w-12 h-12 rounded-full bg-lime-400/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-lime-400/20 transition-colors">
                            <svg className="w-6 h-6 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                        </div>
                        <p className="font-semibold">{t('actions.connect')}</p>
                    </a>

                    <a
                        href="/dashboard/withdrawal"
                        className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/30 hover:bg-white/10 transition-all group text-center"
                    >
                        <div className="w-12 h-12 rounded-full bg-cyan-400/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-cyan-400/20 transition-colors">
                            <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <p className="font-semibold">{t('actions.withdraw')}</p>
                    </a>

                    <a
                        href="/dashboard/history"
                        className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-lime-400/30 hover:bg-white/10 transition-all group text-center"
                    >
                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 group-hover:bg-white/10 transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <p className="font-semibold">{t('actions.history')}</p>
                    </a>

                    <a
                        href="/dashboard/referrals"
                        className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-lime-400/30 hover:bg-white/10 transition-all group text-center"
                    >
                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 group-hover:bg-white/10 transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                            </svg>
                        </div>
                        <p className="font-semibold">{t('actions.referrals')}</p>
                    </a>
                </div>

                {/* Empty State - Show only if no exchanges connected */}
                {stats.connectedExchanges === 0 && (
                    <div className="p-12 rounded-2xl bg-white/5 border border-white/10 text-center">
                        <div className="w-20 h-20 rounded-full bg-lime-400/10 flex items-center justify-center mx-auto mb-4">
                            <svg className="w-10 h-10 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold mb-2">{t('emptyState.title')}</h3>
                        <p className="text-muted mb-6">{t('emptyState.desc')}</p>
                        <a
                            href="/dashboard/accounts"
                            className="inline-flex px-6 py-3 rounded-lg bg-lime-400 text-black font-semibold hover:bg-lime-500 transition-colors"
                        >
                            {t('emptyState.cta')}
                        </a>
                    </div>
                )}

                {/* VIP Tier Info */}
                {profile?.tier && (
                    <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted mb-1">Your VIP Tier</p>
                                <p className="text-2xl font-bold text-purple-400">{profile.tier}</p>
                            </div>
                            {(profile.tier_boost ?? 0) > 0 && (
                                <div className="text-right">
                                    <p className="text-sm text-muted mb-1">Rebate Boost</p>
                                    <p className="text-2xl font-bold text-lime-400">+{profile.tier_boost}%</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
