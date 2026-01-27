'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '@/components/admin';
import { Link } from '@/i18n/routing';
import {
    Users, RefreshCw, DollarSign, ArrowUpRight,
    CheckCircle, XCircle, Loader2, AlertCircle,
    TrendingUp, Wallet, Clock, Play
} from 'lucide-react';
import * as api from '@/lib/api';

interface PendingWithdrawal {
    id: string;
    user_id: string;
    amount: number;
    wallet_address: string;
    wallet_network: string;
    status: string;
    requested_at: string;
    profiles: { email: string; full_name: string };
}

interface PendingRebate {
    user_id: string;
    email: string;
    full_name: string;
    total: number;
    count: number;
}

interface AdminStats {
    total_users: number;
    active_connections: number;
    pending_withdrawal_count: number;
    pending_withdrawal_amount: number;
    pending_rebate_users: number;
    pending_rebate_amount: number;
    total_earned_all_time: number;
    total_fees_tracked: number;
}

export default function AdminPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const [stats, setStats] = useState<AdminStats | null>(null);
    const [pendingWithdrawals, setPendingWithdrawals] = useState<PendingWithdrawal[]>([]);
    const [pendingRebates, setPendingRebates] = useState<PendingRebate[]>([]);

    const [processingId, setProcessingId] = useState<string | null>(null);
    const [syncing, setSyncing] = useState(false);
    const [settling, setSettling] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getAdminDashboard();
            if (res.error) {
                if (res.error === 'Admin access required') {
                    setIsAdmin(false);
                    setError('You do not have admin access');
                } else {
                    throw new Error(res.error);
                }
                return;
            }
            setIsAdmin(true);
            setStats(res.stats);
            setPendingWithdrawals(res.pending_withdrawals || []);
            setPendingRebates(res.pending_rebates || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load admin data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSyncTrades = async () => {
        setSyncing(true);
        try {
            const res = await api.syncTrades();
            if (res.error) throw new Error(res.error);
            alert(`Synced ${res.trades_created} trades for ${res.connections_synced} connections`);
            fetchData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Sync failed');
        } finally {
            setSyncing(false);
        }
    };

    const handleSettleAll = async () => {
        if (!confirm('Settle all pending rebates to available balance?')) return;
        setSettling(true);
        try {
            const res = await api.adminSettleRebates({ batch_all: true });
            if (res.error) throw new Error(res.error);
            alert(`Settled ${res.rebates_settled} rebates for ${res.users_updated} users. Total: $${res.total_amount?.toFixed(2)}`);
            fetchData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Settlement failed');
        } finally {
            setSettling(false);
        }
    };

    const handleWithdrawal = async (id: string, action: 'approve' | 'reject') => {
        const txHash = action === 'approve' ? prompt('Enter TX Hash (optional):') : undefined;
        const reason = action === 'reject' ? prompt('Rejection reason:') : undefined;

        setProcessingId(id);
        try {
            const res = await api.adminProcessWithdrawal({
                withdrawal_id: id,
                action,
                tx_hash: txHash || undefined,
                rejection_reason: reason || undefined
            });
            if (res.error) throw new Error(res.error);
            alert(res.message);
            fetchData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Action failed');
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <Loader2 className="w-8 h-8 animate-spin text-lime-400" />
                </div>
            </AdminLayout>
        );
    }

    if (!isAdmin || error) {
        return (
            <AdminLayout>
                <div className="flex flex-col items-center justify-center min-h-[400px]">
                    <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
                    <h2 className="text-xl font-bold mb-2">Access Denied</h2>
                    <p className="text-muted">{error || 'Admin access required'}</p>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                        <p className="text-muted">Manage withdrawals, rebates, and platform operations</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={handleSyncTrades}
                            disabled={syncing}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors disabled:opacity-50"
                        >
                            {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                            Sync Trades (Demo)
                        </button>
                        <button
                            onClick={fetchData}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                        >
                            <RefreshCw className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                {stats && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Link href="/admin/users" className="block">
                            <StatCard icon={Users} label="Total Users" value={stats.total_users} clickable />
                        </Link>
                        <StatCard icon={ArrowUpRight} label="Active Connections" value={stats.active_connections} />
                        <StatCard icon={DollarSign} label="Fees Tracked" value={`$${stats.total_fees_tracked.toFixed(2)}`} color="cyan" />
                        <StatCard icon={TrendingUp} label="Total Earned" value={`$${stats.total_earned_all_time.toFixed(2)}`} color="lime" />
                    </div>
                )}

                {/* Pending Withdrawals */}
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                    <div className="flex items-center justify-between p-4 border-b border-white/10">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Wallet className="w-5 h-5 text-orange-400" />
                            Pending Withdrawals ({pendingWithdrawals.length})
                        </h2>
                        <div className="flex items-center gap-3">
                            <span className="text-orange-400 font-bold">
                                ${stats?.pending_withdrawal_amount.toFixed(2)}
                            </span>
                            <Link href="/admin/payments" className="text-sm text-lime-400 hover:underline">
                                View All →
                            </Link>
                        </div>
                    </div>
                    {pendingWithdrawals.length === 0 ? (
                        <p className="p-4 text-muted text-center">No pending withdrawals</p>
                    ) : (
                        <div className="divide-y divide-white/10">
                            {pendingWithdrawals.map(w => (
                                <div key={w.id} className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold">{w.profiles?.full_name || w.profiles?.email || 'User'}</p>
                                        <p className="text-sm text-muted">{w.wallet_address}</p>
                                        <p className="text-xs text-muted">{new Date(w.requested_at).toLocaleString()}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-xl font-bold text-lime-400">${w.amount.toFixed(2)}</span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleWithdrawal(w.id, 'approve')}
                                                disabled={processingId === w.id}
                                                className="p-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 disabled:opacity-50"
                                            >
                                                {processingId === w.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                            </button>
                                            <button
                                                onClick={() => handleWithdrawal(w.id, 'reject')}
                                                disabled={processingId === w.id}
                                                className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 disabled:opacity-50"
                                            >
                                                <XCircle className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Pending Rebates */}
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                    <div className="flex items-center justify-between p-4 border-b border-white/10">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Clock className="w-5 h-5 text-yellow-400" />
                            Pending Rebates ({pendingRebates.length} users)
                        </h2>
                        <div className="flex items-center gap-3">
                            <span className="text-yellow-400 font-bold">
                                ${stats?.pending_rebate_amount.toFixed(2)}
                            </span>
                            <button
                                onClick={handleSettleAll}
                                disabled={settling || pendingRebates.length === 0}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-lime-500/20 text-lime-400 hover:bg-lime-500/30 disabled:opacity-50 text-sm"
                            >
                                {settling ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                Settle All
                            </button>
                        </div>
                    </div>
                    {pendingRebates.length === 0 ? (
                        <p className="p-4 text-muted text-center">No pending rebates</p>
                    ) : (
                        <div className="divide-y divide-white/10">
                            {pendingRebates.map(r => (
                                <div key={r.user_id} className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold">{r.full_name || r.email || 'User'}</p>
                                        <p className="text-sm text-muted">{r.count} pending rebates</p>
                                    </div>
                                    <span className="text-lg font-bold text-yellow-400">${r.total.toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}

function StatCard({ icon: Icon, label, value, color = 'white', clickable = false }: {
    icon: React.ElementType;
    label: string;
    value: string | number;
    color?: 'white' | 'lime' | 'cyan';
    clickable?: boolean;
}) {
    const colorClasses = {
        white: 'bg-white/10',
        lime: 'bg-lime-400/10 text-lime-400',
        cyan: 'bg-cyan-400/10 text-cyan-400'
    };
    return (
        <div className={`p-4 rounded-xl bg-white/5 border border-white/10 ${clickable ? 'hover:bg-white/10 hover:border-lime-400/30 cursor-pointer transition-all' : ''}`}>
            <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
            </div>
            <p className="text-sm text-muted">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
            {clickable && <p className="text-xs text-lime-400 mt-1">View all →</p>}
        </div>
    );
}
