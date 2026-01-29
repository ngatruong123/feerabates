'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '@/components/admin';
import {
    Building2, ArrowLeft, Plus, Loader2, AlertCircle,
    Edit, Trash2, CheckCircle, X, ExternalLink
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import * as api from '@/lib/api';
import { useTranslations } from 'next-intl';

interface Exchange {
    id: string;
    slug: string;
    name: string;
    logo_url: string | null;
    rebate_rate: number;
    min_deposit: number;
    status: 'active' | 'coming_soon' | 'inactive';
    referral_link: string | null;
    api_supported: boolean;
    description: string | null;
    features: string[];
    created_at: string;
}

const EMPTY_FORM: {
    slug: string;
    name: string;
    rebate_rate: number;
    status: 'active' | 'coming_soon' | 'inactive';
    referral_link: string;
    api_supported: boolean;
    description: string;
    features: string[];
} = {
    slug: '',
    name: '',
    rebate_rate: 20,
    status: 'coming_soon',
    referral_link: '',
    api_supported: false,
    description: '',
    features: [],
};

export default function AdminExchangesPage() {
    const t = useTranslations('admin');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [exchanges, setExchanges] = useState<Exchange[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

    const fetchExchanges = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getAdminExchanges();
            if (res.error) throw new Error(res.error);
            setExchanges(res.exchanges || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load exchanges');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchExchanges();
    }, [fetchExchanges]);

    const handleAdd = () => {
        setForm(EMPTY_FORM);
        setEditingId(null);
        setShowModal(true);
    };

    const handleEdit = (exchange: Exchange) => {
        setForm({
            slug: exchange.slug,
            name: exchange.name,
            rebate_rate: exchange.rebate_rate,
            status: exchange.status,
            referral_link: exchange.referral_link || '',
            api_supported: exchange.api_supported,
            description: exchange.description || '',
            features: exchange.features || [],
        });
        setEditingId(exchange.id);
        setShowModal(true);
    };

    const handleDeleteClick = (id: string) => {
        setDeleteConfirmId(id);
    };

    const handleDeleteConfirm = async () => {
        if (!deleteConfirmId) return;
        const id = deleteConfirmId;
        setDeleteConfirmId(null);
        setDeleting(id);
        try {
            console.log('Deleting exchange:', id);
            const res = await api.deleteAdminExchange(id);
            console.log('Delete response:', res);
            if (res.error) throw new Error(res.error);
            await fetchExchanges();
        } catch (err) {
            console.error('Delete error:', err);
            setError(err instanceof Error ? err.message : 'Failed to delete');
        } finally {
            setDeleting(null);
        }
    };

    const handleSave = async () => {
        if (!form.name || !form.slug) {
            alert('Tên và Slug là bắt buộc');
            return;
        }
        setSaving(true);
        try {
            if (editingId) {
                const res = await api.updateAdminExchange({ id: editingId, ...form });
                if (res.error) throw new Error(res.error);
            } else {
                const res = await api.createAdminExchange(form);
                if (res.error) throw new Error(res.error);
            }
            setShowModal(false);
            fetchExchanges();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to save');
        } finally {
            setSaving(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-green-500/20 text-green-400';
            case 'coming_soon': return 'bg-yellow-500/20 text-yellow-400';
            case 'inactive': return 'bg-red-500/20 text-red-400';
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
                                <Building2 className="w-6 h-6 text-lime-400" />
                                {t('exchanges.title')}
                            </h1>
                            <p className="text-muted text-sm">
                                {exchanges.length} sàn đã cấu hình
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-lime-500/20 text-lime-400 hover:bg-lime-500/30 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        {t('exchanges.addExchange')}
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <span className="text-red-400">{error}</span>
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-lime-400" />
                    </div>
                ) : (
                    /* Exchanges Grid */
                    <div className="grid gap-4">
                        {exchanges.map((ex) => (
                            <div key={ex.id} className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
                                        <Building2 className="w-6 h-6 text-orange-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">{ex.name}</h3>
                                        <p className="text-sm text-muted">Slug: {ex.slug}</p>
                                        {ex.description && (
                                            <p className="text-xs text-muted mt-1 max-w-md truncate">{ex.description}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-lime-400">{ex.rebate_rate}%</p>
                                        <p className="text-xs text-muted">Tỷ lệ hoàn phí</p>
                                    </div>
                                    <div className="text-center">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${ex.api_supported
                                            ? 'bg-green-500/20 text-green-400'
                                            : 'bg-white/10 text-muted'
                                            }`}>
                                            {ex.api_supported ? 'API ✓' : 'Không API'}
                                        </span>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(ex.status)}`}>
                                        {ex.status.replace('_', ' ')}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleEdit(ex)}
                                            className="p-2 rounded-lg hover:bg-white/10 text-muted hover:text-white transition-colors"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClick(ex.id)}
                                            disabled={deleting === ex.id}
                                            className="p-2 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition-colors disabled:opacity-50"
                                        >
                                            {deleting === ex.id ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                        <div className="bg-gray-900 rounded-2xl border border-white/10 w-full max-w-lg">
                            {/* Modal Header */}
                            <div className="flex items-center justify-between p-4 border-b border-white/10">
                                <h2 className="text-lg font-bold">
                                    {editingId ? 'Sửa Sàn Giao Dịch' : 'Thêm Sàn Mới'}
                                </h2>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-4 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-muted block mb-2">Tên *</label>
                                        <input
                                            type="text"
                                            value={form.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            placeholder="Binance"
                                            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-orange-400/50 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm text-muted block mb-2">Slug *</label>
                                        <input
                                            type="text"
                                            value={form.slug}
                                            onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                                            placeholder="binance"
                                            disabled={!!editingId}
                                            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-orange-400/50 outline-none disabled:opacity-50"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-muted block mb-2">Tỷ Lệ Hoàn Phí (%)</label>
                                        <input
                                            type="number"
                                            value={form.rebate_rate}
                                            onChange={(e) => setForm({ ...form, rebate_rate: Number(e.target.value) })}
                                            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-orange-400/50 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm text-muted block mb-2">Trạng Thái</label>
                                        <select
                                            value={form.status}
                                            onChange={(e) => setForm({ ...form, status: e.target.value as Exchange['status'] })}
                                            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-orange-400/50 outline-none"
                                        >
                                            <option value="active">Hoạt Động</option>
                                            <option value="coming_soon">Sắp Ra Mắt</option>
                                            <option value="inactive">Không Hoạt Động</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm text-muted block mb-2">Link Giới Thiệu</label>
                                    <input
                                        type="url"
                                        value={form.referral_link}
                                        onChange={(e) => setForm({ ...form, referral_link: e.target.value })}
                                        placeholder="https://..."
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-orange-400/50 outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm text-muted block mb-2">Mô Tả</label>
                                    <textarea
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        rows={2}
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-orange-400/50 outline-none resize-none"
                                    />
                                </div>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.api_supported}
                                        onChange={(e) => setForm({ ...form, api_supported: e.target.checked })}
                                        className="w-4 h-4 rounded accent-orange-400"
                                    />
                                    <span className="text-sm">Hỗ Trợ Tích Hợp API</span>
                                </label>
                            </div>

                            {/* Modal Footer */}
                            <div className="flex items-center justify-end gap-3 p-4 border-t border-white/10">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-lime-500 text-black hover:bg-lime-400 transition-colors disabled:opacity-50"
                                >
                                    {saving ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <CheckCircle className="w-4 h-4" />
                                    )}
                                    {editingId ? 'Cập Nhật' : 'Tạo Mới'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {deleteConfirmId && (
                    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                        <div className="bg-gray-900 rounded-2xl border border-red-500/30 w-full max-w-sm p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                                    <Trash2 className="w-6 h-6 text-red-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Xóa Sàn Giao Dịch?</h3>
                                    <p className="text-sm text-muted">Thao tác này không thể hoàn tác</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="flex-1 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleDeleteConfirm}
                                    className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                                >
                                    Xóa
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
