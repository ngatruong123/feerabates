'use client';

import { useState, useCallback, useMemo } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { ExchangeCard } from '@/components/dashboard/exchange-card';
import { ConnectionWizard } from '@/components/dashboard/connection-wizard';
import { MOCK_EXCHANGES, Exchange, ConnectedAccount } from '@/lib/mock-data';
import { useTranslations } from 'next-intl';
import { Search, Filter, Plus, Link as LinkIcon, TrendingUp } from 'lucide-react';

export default function AccountsPage() {
    const t = useTranslations('dashboard.accounts');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedExchange, setSelectedExchange] = useState<Exchange | null>(null);
    const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);

    // Filter exchanges based on search
    const filteredExchanges = useMemo(() => {
        if (!searchQuery.trim()) return MOCK_EXCHANGES;
        return MOCK_EXCHANGES.filter(ex =>
            ex.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery]);

    // Get connected exchange IDs
    const connectedIds = useMemo(() =>
        connectedAccounts.map(acc => acc.exchangeId),
        [connectedAccounts]
    );

    // Handle exchange connection
    const handleConnect = useCallback((exchange: Exchange) => {
        setSelectedExchange(exchange);
    }, []);

    // Handle connection complete
    const handleConnectionComplete = useCallback((uid: string) => {
        if (!selectedExchange) return;

        const newAccount: ConnectedAccount = {
            id: `acc_${Date.now()}`,
            exchangeId: selectedExchange.id,
            uid,
            connectedAt: new Date().toISOString(),
            status: 'active',
            totalRebate: 0,
            lastSync: new Date().toISOString(),
        };

        setConnectedAccounts(prev => [...prev, newAccount]);
        setSelectedExchange(null);
    }, [selectedExchange]);

    // Stats
    const stats = useMemo(() => ({
        totalExchanges: MOCK_EXCHANGES.length,
        connected: connectedAccounts.length,
        avgRebate: Math.round(MOCK_EXCHANGES.reduce((acc, ex) => acc + ex.rebateRate, 0) / MOCK_EXCHANGES.length),
    }), [connectedAccounts.length]);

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
                {connectedAccounts.length > 0 && (
                    <div>
                        <h2 className="text-xl font-bold mb-4">{t('connectedTitle')}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {connectedAccounts.map((account) => {
                                const exchange = MOCK_EXCHANGES.find(ex => ex.id === account.exchangeId);
                                if (!exchange) return null;
                                return (
                                    <ExchangeCard
                                        key={account.id}
                                        exchange={exchange}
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
                        {connectedAccounts.length > 0 ? t('moreExchanges') : t('availableExchanges')}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredExchanges
                            .filter(ex => !connectedIds.includes(ex.id))
                            .map((exchange) => (
                                <ExchangeCard
                                    key={exchange.id}
                                    exchange={exchange}
                                    onConnect={handleConnect}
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
                    exchange={selectedExchange}
                    onClose={() => setSelectedExchange(null)}
                    onComplete={handleConnectionComplete}
                />
            )}
        </DashboardLayout>
    );
}
