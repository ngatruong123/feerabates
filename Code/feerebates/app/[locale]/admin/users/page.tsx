'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '@/components/admin';
import { Link } from '@/i18n/routing';
import {
    Users, Search, ChevronLeft, ChevronRight,
    Loader2, AlertCircle, ArrowLeft, Shield, ShieldOff,
    Wallet, Mail, Calendar, Edit, Trash2, X, CheckCircle, UserPlus
} from 'lucide-react';
import * as api from '@/lib/api';
import { useTranslations } from 'next-intl';

interface User {
    id: string;
    email: string;
    full_name: string | null;
    phone_number: string | null;
    referral_code: string;
    email_verified: boolean;
    is_admin?: boolean;
    created_at: string;
    wallet: {
        available_balance: number;
        pending_balance: number;
        total_earned: number;
    };
    connections_count: number;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
}

const EMPTY_FORM = {
    email: '',
    password: '',
    full_name: '',
    is_admin: false,
};

export default function AdminUsersPage() {
    const t = useTranslations('admin');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, total_pages: 0 });
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');

    // Modal states
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formKey, setFormKey] = useState(0);
    const [saving, setSaving] = useState(false);
    const [modalError, setModalError] = useState<string | null>(null);

    const fetchUsers = useCallback(async (page = 1, searchTerm = '') => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getAdminUsers({ page, limit: 20, search: searchTerm });
            if (res.error) throw new Error(res.error);
            setUsers(res.users || []);
            setPagination(res.pagination);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load users');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers(1, search);
    }, [fetchUsers, search]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setSearch(searchInput);
    };

    const handlePageChange = (newPage: number) => {
        fetchUsers(newPage, search);
    };

    // Add User
    const handleAddClick = () => {
        setForm({ email: '', password: '', full_name: '', is_admin: false });
        setFormKey(prev => prev + 1);  // Force fresh form
        setModalError(null);  // Clear previous errors
        setShowAddModal(true);
    };

    const handleAddSubmit = async () => {
        if (!form.email || !form.password) {
            setModalError('Email và mật khẩu là bắt buộc');
            return;
        }
        if (form.password.length < 8) {
            setModalError('Mật khẩu phải có ít nhất 8 ký tự');
            return;
        }
        setSaving(true);
        setModalError(null);
        try {
            const res = await api.createAdminUser(form);
            if (res.error) throw new Error(res.error);
            setShowAddModal(false);
            setSuccess('Tạo người dùng thành công');
            fetchUsers(pagination.page, search);
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setModalError(err instanceof Error ? err.message : 'Failed to create user');
        } finally {
            setSaving(false);
        }
    };

    // Edit User
    const handleEditClick = (user: User, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedUser(user);
        setForm({
            email: user.email,
            password: '',
            full_name: user.full_name || '',
            is_admin: user.is_admin || false,
        });
        setModalError(null);  // Clear previous errors
        setShowEditModal(true);
    };

    const handleEditSubmit = async () => {
        if (!selectedUser) return;
        setSaving(true);
        setModalError(null);
        try {
            const res = await api.updateAdminUser({
                user_id: selectedUser.id,
                full_name: form.full_name,
                is_admin: form.is_admin,
            });
            if (res.error) throw new Error(res.error);
            setShowEditModal(false);
            setSuccess('Cập nhật người dùng thành công');
            fetchUsers(pagination.page, search);
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setModalError(err instanceof Error ? err.message : 'Failed to update user');
        } finally {
            setSaving(false);
        }
    };

    // Delete User
    const handleDeleteClick = (user: User, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedUser(user);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedUser) return;
        setSaving(true);
        try {
            const res = await api.deleteAdminUser(selectedUser.id);
            if (res.error) throw new Error(res.error);
            setShowDeleteModal(false);
            setSuccess('Xóa người dùng thành công');
            fetchUsers(pagination.page, search);
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete user');
        } finally {
            setSaving(false);
        }
    };

    // Toggle Admin
    const handleToggleAdmin = async (user: User, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            const res = await api.toggleAdminStatus(user.id, !user.is_admin);
            if (res.error) throw new Error(res.error);
            setSuccess(user.is_admin ? 'Đã xóa quyền Admin' : 'Đã thăng cấp thành Admin');
            fetchUsers(pagination.page, search);
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update status');
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/admin"
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                                <Users className="w-5 sm:w-6 h-5 sm:h-6 text-lime-400" />
                                {t('users.title')}
                            </h1>
                            <p className="text-muted text-sm">
                                {pagination.total} {t('users.totalUsers')}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleAddClick}
                        className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-lime-500/20 text-lime-400 hover:bg-lime-500/30 transition-colors w-full sm:w-auto"
                    >
                        <UserPlus className="w-4 h-4" />
                        <span className="sm:inline">Thêm Người Dùng</span>
                    </button>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder={t('users.searchPlaceholder')}
                            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2.5 rounded-lg bg-lime-400/20 text-lime-400 hover:bg-lime-400/30 transition-colors w-full sm:w-auto"
                    >
                        Tìm Kiếm
                    </button>
                </form>

                {/* Messages */}
                {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <span className="text-red-400">{error}</span>
                        <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-300">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}
                {success && (
                    <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span className="text-green-400">{success}</span>
                    </div>
                )}

                {/* Users Table */}
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-x-auto">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-lime-400" />
                        </div>
                    ) : users.length === 0 ? (
                        <div className="text-center py-12 text-muted">{t('users.noUsers')}</div>
                    ) : (
                        <>
                            {/* Table Header */}
                            <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-white/5 text-sm text-muted font-medium min-w-[800px]">
                                <div className="col-span-4">{t('users.name')}</div>
                                <div className="col-span-2 text-center">{t('users.balance')}</div>
                                <div className="col-span-2 text-center">Vai Trò</div>
                                <div className="col-span-2 text-center">{t('users.joined')}</div>
                                <div className="col-span-2 text-center">{t('users.actions')}</div>
                            </div>

                            {/* Table Body */}
                            {users.map((user) => (
                                <Link
                                    key={user.id}
                                    href={`/admin/users/${user.id}`}
                                    className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer min-w-[800px]"
                                >
                                    <div className="col-span-4 flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${user.is_admin
                                            ? 'bg-gradient-to-br from-orange-400/30 to-red-400/30'
                                            : 'bg-gradient-to-br from-lime-400/20 to-cyan-400/20'
                                            }`}>
                                            <span className={`text-lg font-bold ${user.is_admin ? 'text-orange-400' : 'text-lime-400'}`}>
                                                {(user.full_name || user.email).charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold truncate flex items-center gap-2">
                                                {user.full_name || 'No name'}
                                                {user.is_admin && (
                                                    <span className="px-1.5 py-0.5 rounded text-xs bg-orange-500/20 text-orange-400">
                                                        Admin
                                                    </span>
                                                )}
                                            </p>
                                            <p className="text-sm text-muted truncate flex items-center gap-1">
                                                <Mail className="w-3 h-3" />
                                                {user.email}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-span-2 flex items-center justify-center">
                                        <div className="flex items-center gap-1 text-lime-400 font-semibold">
                                            <Wallet className="w-4 h-4" />
                                            ${user.wallet.available_balance.toFixed(2)}
                                        </div>
                                    </div>
                                    <div className="col-span-2 flex items-center justify-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.is_admin
                                            ? 'bg-orange-500/20 text-orange-400'
                                            : 'bg-white/10 text-muted'
                                            }`}>
                                            {user.is_admin ? 'Admin' : 'User'}
                                        </span>
                                    </div>
                                    <div className="col-span-2 flex items-center justify-center">
                                        <span className="text-sm text-muted flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(user.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="col-span-2 flex items-center justify-center gap-1">
                                        <button
                                            onClick={(e) => handleToggleAdmin(user, e)}
                                            title={user.is_admin ? 'Remove admin' : 'Make admin'}
                                            className={`p-2 rounded-lg transition-colors ${user.is_admin
                                                ? 'hover:bg-red-500/20 text-orange-400'
                                                : 'hover:bg-orange-500/20 text-muted hover:text-orange-400'
                                                }`}
                                        >
                                            {user.is_admin ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                                        </button>
                                        <button
                                            onClick={(e) => handleEditClick(user, e)}
                                            className="p-2 rounded-lg hover:bg-white/10 text-muted hover:text-white transition-colors"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={(e) => handleDeleteClick(user, e)}
                                            className="p-2 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </Link>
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
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <span className="px-4 py-2 text-sm">
                                Trang {pagination.page} / {pagination.total_pages}
                            </span>
                            <button
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page >= pagination.total_pages}
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 transition-colors"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Add User Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                        <div className="bg-gray-900 rounded-2xl border border-white/10 w-full max-w-md">
                            <div className="flex items-center justify-between p-4 border-b border-white/10">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <UserPlus className="w-5 h-5 text-lime-400" />
                                    Thêm Người Dùng Mới
                                </h2>
                                <button onClick={() => setShowAddModal(false)} className="p-2 rounded-lg hover:bg-white/10">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="p-4 space-y-4">
                                {modalError && (
                                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                                        <span className="text-red-400 text-sm">{modalError}</span>
                                    </div>
                                )}
                                <div>
                                    <label className="text-sm text-muted block mb-2">Email *</label>
                                    <input
                                        key={`email-${formKey}`}
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        autoComplete="off"
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm text-muted block mb-2">Mật Khẩu *</label>
                                    <input
                                        key={`password-${formKey}`}
                                        type="password"
                                        value={form.password}
                                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                                        autoComplete="new-password"
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm text-muted block mb-2">Họ Tên</label>
                                    <input
                                        key={`name-${formKey}`}
                                        type="text"
                                        value={form.full_name}
                                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                                        autoComplete="off"
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                                    />
                                </div>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.is_admin}
                                        onChange={(e) => setForm({ ...form, is_admin: e.target.checked })}
                                        className="w-4 h-4 rounded accent-orange-400"
                                    />
                                    <span className="text-sm">Quyền Admin</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-3 p-4 border-t border-white/10">
                                <button onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg hover:bg-white/10">
                                    Hủy
                                </button>
                                <button
                                    onClick={handleAddSubmit}
                                    disabled={saving}
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-lime-500 text-black font-medium hover:bg-lime-400 disabled:opacity-50"
                                >
                                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Tạo Người Dùng
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Edit User Modal */}
                {showEditModal && selectedUser && (
                    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                        <div className="bg-gray-900 rounded-2xl border border-white/10 w-full max-w-md">
                            <div className="flex items-center justify-between p-4 border-b border-white/10">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <Edit className="w-5 h-5 text-cyan-400" />
                                    Sửa Người Dùng
                                </h2>
                                <button onClick={() => setShowEditModal(false)} className="p-2 rounded-lg hover:bg-white/10">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="p-4 space-y-4">
                                {modalError && (
                                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                                        <span className="text-red-400 text-sm">{modalError}</span>
                                    </div>
                                )}
                                <div>
                                    <label className="text-sm text-muted block mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={form.email}
                                        disabled
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 opacity-50"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm text-muted block mb-2">Họ Tên</label>
                                    <input
                                        type="text"
                                        value={form.full_name}
                                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-cyan-400/50 outline-none"
                                    />
                                </div>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.is_admin}
                                        onChange={(e) => setForm({ ...form, is_admin: e.target.checked })}
                                        className="w-4 h-4 rounded accent-orange-400"
                                    />
                                    <span className="text-sm">Quyền Admin</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-3 p-4 border-t border-white/10">
                                <button onClick={() => setShowEditModal(false)} className="px-4 py-2 rounded-lg hover:bg-white/10">
                                    Hủy
                                </button>
                                <button
                                    onClick={handleEditSubmit}
                                    disabled={saving}
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-black font-medium hover:bg-cyan-400 disabled:opacity-50"
                                >
                                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Cập Nhật
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {showDeleteModal && selectedUser && (
                    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                        <div className="bg-gray-900 rounded-2xl border border-red-500/30 w-full max-w-sm p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                                    <Trash2 className="w-6 h-6 text-red-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Xóa Người Dùng?</h3>
                                    <p className="text-sm text-muted">{selectedUser.email}</p>
                                </div>
                            </div>
                            <p className="text-sm text-muted mb-4">
                                Thao tác này sẽ xóa vĩnh viễn người dùng và toàn bộ dữ liệu. Không thể hoàn tác.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    className="flex-1 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleDeleteConfirm}
                                    disabled={saving}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                                >
                                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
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
