'use client';

import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';

export default function DashboardPage() {
    const t = useTranslations('dashboard');

    // Mock user data
    const stats = {
        totalRebate: 0.00,
        pendingRebate: 0.00,
        totalWithdrawn: 0.00,
        connectedExchanges: 0
    };

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Welcome Header */}
                <div>
                    <h1 className="text-3xl font-bold mb-2">
                        {t('header.welcome')} 👋
                    </h1>
                    <p className="text-muted">
                        {t('header.subtitle')}
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Total Rebate */}
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-lime-400/10 to-lime-400/5 border border-lime-400/20">
                        <p className="text-sm text-muted mb-1">{t('stats.totalRebate')}</p>
                        <p className="text-3xl font-bold text-lime-400">${stats.totalRebate.toFixed(2)}</p>
                        <p className="text-xs text-muted mt-2">+0% from last month</p>
                    </div>

                    {/* Pending */}
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-sm text-muted mb-1">{t('stats.pending')}</p>
                        <p className="text-3xl font-bold text-cyan-400">${stats.pendingRebate.toFixed(2)}</p>
                        <p className="text-xs text-muted mt-2">Processing</p>
                    </div>

                    {/* Withdrawn */}
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-sm text-muted mb-1">{t('stats.withdrawn')}</p>
                        <p className="text-3xl font-bold">${stats.totalWithdrawn.toFixed(2)}</p>
                        <p className="text-xs text-muted mt-2">All time</p>
                    </div>

                    {/* Connected Exchanges */}
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-sm text-muted mb-1">{t('stats.exchanges')}</p>
                        <p className="text-3xl font-bold">{stats.connectedExchanges}</p>
                        <p className="text-xs text-muted mt-2">{t('stats.exchangesDesc')}</p>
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

                {/* Empty State */}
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
            </div>
        </DashboardLayout>
    );
}
