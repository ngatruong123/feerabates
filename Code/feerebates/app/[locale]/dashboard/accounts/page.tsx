'use client';

import { useState, useCallback, useMemo } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { ExchangeCard } from '@/components/dashboard/exchange-card';
import { ConnectionWizard } from '@/components/dashboard/connection-wizard';
import { useTranslations } from 'next-intl';
import { Search, Plus, Link as LinkIcon, TrendingUp, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { useExchanges, useConnections } from '@/hooks/useApi';
import { Exchange } from '@/lib/mock-data';
import type { Exchange as ApiExchange } from '@/types/api';
import * as api from '@/lib/api';

// Transform API exchange to component format
interface ExchangeDisplay {
    id: string;
    name: string;
    logo: string;
    rebateRate: number;
    description: string;
    isPopular: boolean;
}

export default function AccountsPage() {
    const t = useTranslations('dashboard.accounts');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedExchange, setSelectedExchange] = useState<ExchangeDisplay | null>(null);
    const [_connecting, setConnecting] = useState(false);
    const [_connectError, setConnectError] = useState<string | null>(null);

    // Fetch real data from API
    const { data: exchangesData, loading: exchangesLoading, error: exchangesError, refresh: refreshExchanges } = useExchanges();
    const { data: connectionsData, loading: connectionsLoading, error: connectionsError, refresh: refreshConnections } = useConnections();

    const loading = exchangesLoading || connectionsLoading;
    const error = exchangesError || connectionsError;

    // Transform exchanges from API format
    const exchanges: ExchangeDisplay[] = useMemo(() => {
        if (!exchangesData || !Array.isArray(exchangesData)) return [];
        return (exchangesData as ApiExchange[]).map((ex) => ({
            id: ex.id,
            name: ex.exchange_name,
            logo: ex.logo_url || `/exchanges/${(ex.exchange_name || '').toLowerCase()}.svg`,
            rebateRate: Math.max(ex.spot_rebate_pct || 0, ex.futures_rebate_pct || 0),
            description: `Up to ${Math.max(ex.spot_rebate_pct || 0, ex.futures_rebate_pct || 0)}% rebate on trading fees`,
            isPopular: ex.is_active,
        }));
    }, [exchangesData]);

    // Get connected exchange IDs
    const connectedIds = useMemo(() => {
        if (!connectionsData || !Array.isArray(connectionsData)) return [];
        return connectionsData.map((conn) => conn.exchange_id);
    }, [connectionsData]);

    // Filter exchanges based on search
    const filteredExchanges = useMemo(() => {
        if (!searchQuery.trim()) return exchanges;
        return exchanges.filter(ex =>
            ex.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, exchanges]);

    // Handle exchange connection
    // Convert ExchangeDisplay to Exchange format for components
    const toExchange = useCallback((ex: ExchangeDisplay): Exchange => ({
        id: ex.id,
        name: ex.name,
        logo: ex.logo,
        rebateRate: ex.rebateRate,
        minWithdraw: 10,
        status: 'active',
        features: [],
        tradingVolume24h: 0,
        color: '#22c55e',
    }), []);

    const handleConnect = useCallback((exchange: ExchangeDisplay) => {
        setSelectedExchange(exchange);
        setConnectError(null);
    }, []);

    // Handle connection complete
    const handleConnectionComplete = useCallback(async (uid: string) => {
        if (!selectedExchange) return;

        setConnecting(true);
        setConnectError(null);

        try {
            const token = localStorage.getItem('access_token');
            if (!token) throw new Error('Not authenticated');

            // Connect exchange via API
            await api.connectExchange({
                exchange_id: selectedExchange.id,
                uid: uid,
            });

            // Refresh connections list
            await refreshConnections();
            setSelectedExchange(null);
        } catch (err) {
            setConnectError(err instanceof Error ? err.message : 'Failed to connect exchange');
        } finally {
            setConnecting(false);
        }
    }, [selectedExchange, refreshConnections]);

    // Stats
    const stats = useMemo(() => ({
        totalExchanges: exchanges.length,
        connected: connectedIds.length,
        avgRebate: exchanges.length > 0
            ? Math.round(exchanges.reduce((acc, ex) => acc + ex.rebateRate, 0) / exchanges.length)
            : 0,
    }), [exchanges, connectedIds.length]);

    // Loading state
    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-lime-400" />
                        <p className="text-muted">Loading exchanges...</p>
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
                            onClick={() => { refreshExchanges(); refreshConnections(); }}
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
                            onClick={() => { refreshExchanges(); refreshConnections(); }}
                            className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                            title="Refresh"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={t('searchPlaceholder')}
                                className="pl-10 pr-4 py-2.5 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all w-64"
                            />
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-lime-400/10 flex items-center justify-center">
                                <LinkIcon className="w-5 h-5 text-lime-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.connected')}</p>
                                <p className="text-2xl font-bold">{stats.connected}/{stats.totalExchanges}</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-cyan-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.avgRebate')}</p>
                                <p className="text-2xl font-bold text-lime-400">{stats.avgRebate}%</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-5 rounded-xl bg-gradient-to-r from-lime-400/10 to-cyan-400/10 border border-lime-400/20">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-lime-400/20 flex items-center justify-center">
                                <Plus className="w-5 h-5 text-lime-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.available')}</p>
                                <p className="text-2xl font-bold">{stats.totalExchanges - stats.connected}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Connected Accounts Section */}
                {connectedIds.length > 0 && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">{t('connectedTitle')}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {(connectionsData || []).map((connection) => {
                                const ex = exchanges.find(e => e.id === connection.exchange_id);
                                if (!ex) return null;
                                return (
                                    <ExchangeCard
                                        key={connection.id}
                                        exchange={toExchange(ex)}
                                        isConnected={true}
                                    />
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Available Exchanges */}
                <div>
                    <h2 className="text-xl font-bold mb-4">
                        {connectedIds.length > 0 ? t('moreExchanges') : t('availableExchanges')}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredExchanges
                            .filter(ex => !connectedIds.includes(ex.id))
                            .map((ex) => (
                                <ExchangeCard
                                    key={ex.id}
                                    exchange={toExchange(ex)}
                                    onConnect={() => handleConnect(ex)}
                                />
                            ))}
                    </div>
                    {filteredExchanges.filter(ex => !connectedIds.includes(ex.id)).length === 0 && (
                        <div className="text-center py-12 text-muted">
                            {searchQuery ? t('noResults') : t('allConnected')}
                        </div>
                    )}
                </div>
            </div>

            {/* Connection Wizard Modal */}
            {selectedExchange && (
                <ConnectionWizard
                    exchange={toExchange(selectedExchange)}
                    onClose={() => setSelectedExchange(null)}
                    onComplete={handleConnectionComplete}
                />
            )}
        </DashboardLayout>
    );
}
