'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '@/components/admin';
import { Link } from '@/i18n/routing';
import {
    DollarSign, ArrowLeft, ChevronLeft, ChevronRight,
    Loader2, AlertCircle, CheckCircle, XCircle, Clock,
    Filter, Calendar, ExternalLink
} from 'lucide-react';
import * as api from '@/lib/api';
import { useTranslations } from 'next-intl';

interface Withdrawal {
    id: string;
    user_id: string;
    amount: number;
    wallet_address: string;
    wallet_network: string;
    status: 'pending' | 'completed' | 'rejected';
    tx_hash: string | null;
    rejection_reason: string | null;
    requested_at: string;
    processed_at: string | null;
    profiles: { email: string; full_name: string };
}

interface Stats {
    total_paid: number;
    total_pending: number;
    total_rejected: number;
    count_completed: number;
    count_pending: number;
    count_rejected: number;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
}

export default function AdminPaymentsPage() {
    const t = useTranslations('admin');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, total_pages: 0 });

    // Filters
    const [statusFilter, setStatusFilter] = useState('');

    const fetchPayments = useCallback(async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getAdminPayments({
                page,
                limit: 20,
                status: statusFilter || undefined
            });
            if (res.error) throw new Error(res.error);
            setWithdrawals(res.withdrawals || []);
            setStats(res.stats);
            setPagination(res.pagination);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load payments');
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchPayments(1);
    }, [fetchPayments]);

    const handlePageChange = (newPage: number) => {
        fetchPayments(newPage);
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return <CheckCircle className="w-4 h-4 text-green-400" />;
            case 'pending': return <Clock className="w-4 h-4 text-yellow-400" />;
            case 'rejected': return <XCircle className="w-4 h-4 text-red-400" />;
            default: return null;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-500/20 text-green-400';
            case 'pending': return 'bg-yellow-500/20 text-yellow-400';
            case 'rejected': return 'bg-red-500/20 text-red-400';
            default: return 'bg-white/10 text-white';
        }
    };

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
                                <DollarSign className="w-6 h-6 text-lime-400" />
                                {t('payments.title')}
                            </h1>
                            <p className="text-muted text-sm">
                                {pagination.total} giao dịch rút tiền
                            </p>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                {stats && (
                    <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                            <div className="flex items-center gap-2 mb-2">
                                <CheckCircle className="w-5 h-5 text-green-400" />
                                <span className="text-sm text-muted">{t('payments.completed')}</span>
                            </div>
                            <p className="text-2xl font-bold text-green-400">${stats.total_paid.toFixed(2)}</p>
                            <p className="text-sm text-muted">{stats.count_completed} giao dịch</p>
                        </div>
                        <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                            <div className="flex items-center gap-2 mb-2">
                                <Clock className="w-5 h-5 text-yellow-400" />
                                <span className="text-sm text-muted">{t('payments.pending')}</span>
                            </div>
                            <p className="text-2xl font-bold text-yellow-400">${stats.total_pending.toFixed(2)}</p>
                            <p className="text-sm text-muted">{stats.count_pending} chờ xử lý</p>
                        </div>
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                            <div className="flex items-center gap-2 mb-2">
                                <XCircle className="w-5 h-5 text-red-400" />
                                <span className="text-sm text-muted">{t('payments.rejected')}</span>
                            </div>
                            <p className="text-2xl font-bold text-red-400">${stats.total_rejected.toFixed(2)}</p>
                            <p className="text-sm text-muted">{stats.count_rejected} từ chối</p>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-muted" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none text-sm"
                        >
                            <option value="">Tất Cả Trạng Thái</option>
                            <option value="completed">Hoàn Thành</option>
                            <option value="pending">Đang Chờ</option>
                            <option value="rejected">Từ Chối</option>
                        </select>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <span className="text-red-400">{error}</span>
                    </div>
                )}

                {/* Table */}
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-lime-400" />
                        </div>
                    ) : withdrawals.length === 0 ? (
                        <div className="text-center py-12 text-muted">
                            Không tìm thấy giao dịch
                        </div>
                    ) : (
                        <>
                            {/* Table Header */}
                            <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-white/5 text-sm text-muted font-medium">
                                <div className="col-span-3">{t('payments.user')}</div>
                                <div className="col-span-2 text-center">{t('payments.amount')}</div>
                                <div className="col-span-2 text-center">{t('payments.status')}</div>
                                <div className="col-span-3">{t('payments.wallet')}</div>
                                <div className="col-span-2 text-center">{t('payments.date')}</div>
                            </div>

                            {/* Table Body */}
                            {withdrawals.map((w) => (
                                <div key={w.id} className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <div className="col-span-3">
                                        <Link
                                            href={`/admin/users/${w.user_id}`}
                                            className="font-semibold hover:text-lime-400 transition-colors"
                                        >
                                            {w.profiles?.full_name || 'No name'}
                                        </Link>
                                        <p className="text-sm text-muted truncate">{w.profiles?.email}</p>
                                    </div>
                                    <div className="col-span-2 flex items-center justify-center">
                                        <span className="text-lg font-bold text-lime-400">${w.amount.toFixed(2)}</span>
                                    </div>
                                    <div className="col-span-2 flex items-center justify-center">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(w.status)}`}>
                                            {getStatusIcon(w.status)}
                                            {w.status}
                                        </span>
                                    </div>
                                    <div className="col-span-3">
                                        <p className="text-sm truncate" title={w.wallet_address}>
                                            {w.wallet_address.slice(0, 8)}...{w.wallet_address.slice(-6)}
                                        </p>
                                        <div className="flex items-center gap-2 text-xs text-muted">
                                            <span>{w.wallet_network}</span>
                                            {w.tx_hash && (
                                                <a
                                                    href={`https://bscscan.com/tx/${w.tx_hash}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-lime-400 hover:underline flex items-center gap-1"
                                                >
                                                    TX <ExternalLink className="w-3 h-3" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <div className="col-span-2 flex flex-col items-center justify-center">
                                        <span className="text-sm flex items-center gap-1">
                                            <Calendar className="w-3 h-3 text-muted" />
                                            {new Date(w.requested_at).toLocaleDateString()}
                                        </span>
                                        <span className="text-xs text-muted">
                                            {new Date(w.requested_at).toLocaleTimeString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                </div>

                {/* Pagination */}
                {pagination.total_pages > 1 && (
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted">
                            Hiển thị {((pagination.page - 1) * pagination.limit) + 1} đến {Math.min(pagination.page * pagination.limit, pagination.total)} trong {pagination.total}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page <= 1}
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <span className="px-4 py-2 text-sm">
                                Trang {pagination.page} / {pagination.total_pages}
                            </span>
                            <button
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page >= pagination.total_pages}
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
