'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { AdminLayout } from '@/components/admin';
import { Link } from '@/i18n/routing';
import {
    User, ArrowLeft, Loader2, AlertCircle,
    Mail, Phone, Calendar, Gift, Wallet,
    Link2, TrendingUp, Clock, CheckCircle,
    XCircle, History, DollarSign
} from 'lucide-react';
import * as api from '@/lib/api';

interface UserData {
    user: {
        id: string;
        email: string;
        full_name: string | null;
        phone_number: string | null;
        referral_code: string;
        referred_by: string | null;
        email_verified: boolean;
        created_at: string;
    };
    wallet: {
        available_balance: number;
        pending_balance: number;
        total_earned: number;
    };
    connections: Array<{
        id: string;
        exchange_slug: string;
        exchange_uid: string;
        status: string;
        created_at: string;
    }>;
    trades: Array<{
        id: string;
        symbol: string;
        side: string;
        quantity: number;
        price: number;
        fee_paid: number;
        executed_at: string;
    }>;
    rebate_summary: {
        pending: number;
        confirmed: number;
        settled: number;
        total: number;
    };
    withdrawals: Array<{
        id: string;
        amount: number;
        wallet_address: string;
        status: string;
        requested_at: string;
    }>;
    referrals: Array<{
        id: string;
        email: string;
        full_name: string | null;
        created_at: string;
    }>;
}

export default function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<UserData | null>(null);

    const fetchUser = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getAdminUsers({ user_id: id });
            if (res.error) throw new Error(res.error);
            setData(res);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load user');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <Loader2 className="w-8 h-8 animate-spin text-lime-400" />
                </div>
            </AdminLayout>
        );
    }

    if (error || !data) {
        return (
            <AdminLayout>
                <div className="flex flex-col items-center justify-center min-h-[400px]">
                    <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
                    <h2 className="text-xl font-bold mb-2">Error</h2>
                    <p className="text-muted">{error || 'User not found'}</p>
                    <Link href="/admin/users" className="mt-4 text-lime-400 hover:underline">
                        ← Back to Users
                    </Link>
                </div>
            </AdminLayout>
        );
    }

    const { user, wallet, connections, trades, rebate_summary, withdrawals, referrals } = data;

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/users"
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-lime-400/20 to-cyan-400/20 flex items-center justify-center">
                            <User className="w-8 h-8 text-lime-400" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">
                                {user.full_name || 'No Name'}
                            </h1>
                            <p className="text-muted flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                {user.email}
                                {user.email_verified && (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                )}
                            </p>
                        </div>
                    </div>
                </div>

                {/* User Info Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <InfoCard
                        icon={Wallet}
                        label="Available Balance"
                        value={`$${wallet.available_balance.toFixed(2)}`}
                        color="lime"
                    />
                    <InfoCard
                        icon={Clock}
                        label="Pending Balance"
                        value={`$${wallet.pending_balance.toFixed(2)}`}
                        color="yellow"
                    />
                    <InfoCard
                        icon={TrendingUp}
                        label="Total Earned"
                        value={`$${wallet.total_earned.toFixed(2)}`}
                        color="cyan"
                    />
                    <InfoCard
                        icon={Link2}
                        label="Connections"
                        value={connections.length.toString()}
                        color="white"
                    />
                </div>

                {/* Profile Details */}
                <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                    <h2 className="text-lg font-bold mb-4">Profile Details</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <DetailItem icon={Phone} label="Phone" value={user.phone_number || 'Not set'} />
                        <DetailItem icon={Gift} label="Referral Code" value={user.referral_code} />
                        <DetailItem icon={Calendar} label="Joined" value={new Date(user.created_at).toLocaleDateString()} />
                    </div>
                </div>

                {/* Exchange Connections */}
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Link2 className="w-5 h-5 text-cyan-400" />
                            Exchange Connections ({connections.length})
                        </h2>
                    </div>
                    {connections.length === 0 ? (
                        <p className="p-4 text-muted text-center">No exchange connections</p>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {connections.map(conn => (
                                <div key={conn.id} className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold uppercase">{conn.exchange_slug}</p>
                                        <p className="text-sm text-muted">UID: {conn.exchange_uid}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${conn.status === 'active'
                                            ? 'bg-green-500/20 text-green-400'
                                            : 'bg-yellow-500/20 text-yellow-400'
                                        }`}>
                                        {conn.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Rebate Summary */}
                <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-lime-400" />
                        Rebate Summary
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-yellow-400">${rebate_summary.pending.toFixed(2)}</p>
                            <p className="text-sm text-muted">Pending</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-cyan-400">${rebate_summary.confirmed.toFixed(2)}</p>
                            <p className="text-sm text-muted">Confirmed</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-green-400">${rebate_summary.settled.toFixed(2)}</p>
                            <p className="text-sm text-muted">Settled</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-lime-400">${rebate_summary.total.toFixed(2)}</p>
                            <p className="text-sm text-muted">Total</p>
                        </div>
                    </div>
                </div>

                {/* Recent Trades */}
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <History className="w-5 h-5 text-cyan-400" />
                            Recent Trades ({trades.length})
                        </h2>
                    </div>
                    {trades.length === 0 ? (
                        <p className="p-4 text-muted text-center">No trades yet</p>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {trades.slice(0, 5).map(trade => (
                                <div key={trade.id} className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold">{trade.symbol}</p>
                                        <p className={`text-sm ${trade.side === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                                            {trade.side.toUpperCase()} {trade.quantity}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold">${trade.price.toFixed(2)}</p>
                                        <p className="text-sm text-yellow-400">Fee: ${trade.fee_paid.toFixed(4)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Withdrawals */}
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Wallet className="w-5 h-5 text-orange-400" />
                            Withdrawals ({withdrawals.length})
                        </h2>
                    </div>
                    {withdrawals.length === 0 ? (
                        <p className="p-4 text-muted text-center">No withdrawals</p>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {withdrawals.map(w => (
                                <div key={w.id} className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold">${w.amount.toFixed(2)}</p>
                                        <p className="text-sm text-muted truncate max-w-[200px]">{w.wallet_address}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${w.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                                                w.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                                    'bg-red-500/20 text-red-400'
                                            }`}>
                                            {w.status}
                                        </span>
                                        <p className="text-xs text-muted mt-1">
                                            {new Date(w.requested_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Referrals */}
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Gift className="w-5 h-5 text-lime-400" />
                            Referrals ({referrals.length})
                        </h2>
                    </div>
                    {referrals.length === 0 ? (
                        <p className="p-4 text-muted text-center">No referrals yet</p>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {referrals.map(ref => (
                                <Link
                                    key={ref.id}
                                    href={`/admin/users/${ref.id}`}
                                    className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                                >
                                    <div>
                                        <p className="font-semibold">{ref.full_name || ref.email}</p>
                                        <p className="text-sm text-muted">{ref.email}</p>
                                    </div>
                                    <span className="text-sm text-muted">
                                        {new Date(ref.created_at).toLocaleDateString()}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}

function InfoCard({ icon: Icon, label, value, color }: {
    icon: React.ElementType;
    label: string;
    value: string;
    color: 'lime' | 'cyan' | 'yellow' | 'white'
}) {
    const colors = {
        lime: 'text-lime-400 bg-lime-400/10',
        cyan: 'text-cyan-400 bg-cyan-400/10',
        yellow: 'text-yellow-400 bg-yellow-400/10',
        white: 'text-white bg-white/10'
    };
    return (
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className={`w-10 h-10 rounded-lg ${colors[color]} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
            </div>
            <p className="text-sm text-muted">{label}</p>
            <p className="text-xl font-bold">{value}</p>
        </div>
    );
}

function DetailItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
    return (
        <div className="flex items-center gap-3">
            <Icon className="w-5 h-5 text-muted" />
            <div>
                <p className="text-sm text-muted">{label}</p>
                <p className="font-medium">{value}</p>
            </div>
        </div>
    );
}
