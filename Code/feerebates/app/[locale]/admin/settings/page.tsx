'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '@/components/admin';
import {
    Settings, ArrowLeft, Save, DollarSign, Shield, Globe,
    Loader2, AlertCircle, CheckCircle, Gift, Bell
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import * as api from '@/lib/api';
import { useTranslations } from 'next-intl';

interface SettingsState {
    withdrawal_limits: { min: number; max: number; fee: number };
    platform_fee: { percent: number };
    access_control: { enable_signups: boolean; maintenance_mode: boolean };
    referral_bonus: { percent: number; enabled: boolean };
    notification_settings: { email_on_withdrawal: boolean; email_on_new_user: boolean };
}

const DEFAULT_SETTINGS: SettingsState = {
    withdrawal_limits: { min: 10, max: 1000, fee: 1 },
    platform_fee: { percent: 5 },
    access_control: { enable_signups: true, maintenance_mode: false },
    referral_bonus: { percent: 10, enabled: true },
    notification_settings: { email_on_withdrawal: true, email_on_new_user: true },
};

export default function AdminSettingsPage() {
    const t = useTranslations('admin');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);

    const fetchSettings = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getAdminSettings();
            if (res.error) throw new Error(res.error);
            if (res.settings) {
                setSettings({
                    withdrawal_limits: res.settings.withdrawal_limits || DEFAULT_SETTINGS.withdrawal_limits,
                    platform_fee: res.settings.platform_fee || DEFAULT_SETTINGS.platform_fee,
                    access_control: res.settings.access_control || DEFAULT_SETTINGS.access_control,
                    referral_bonus: res.settings.referral_bonus || DEFAULT_SETTINGS.referral_bonus,
                    notification_settings: res.settings.notification_settings || DEFAULT_SETTINGS.notification_settings,
                });
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load settings');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    const handleSave = async (key: keyof SettingsState) => {
        setSaving(key);
        setError(null);
        setSuccess(null);
        try {
            const res = await api.updateAdminSetting(key, settings[key]);
            if (res.error) throw new Error(res.error);
            setSuccess(`Đã cập nhật ${key.replace('_', ' ')}!`);
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save');
        } finally {
            setSaving(null);
        }
    };

    const handleSaveAll = async () => {
        setSaving('all');
        setError(null);
        setSuccess(null);
        try {
            for (const key of Object.keys(settings) as (keyof SettingsState)[]) {
                const res = await api.updateAdminSetting(key, settings[key]);
                if (res.error) throw new Error(res.error);
            }
            setSuccess('Đã lưu tất cả cài đặt!');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save');
        } finally {
            setSaving(null);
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
                                <Settings className="w-6 h-6 text-lime-400" />
                                {t('settings.title')}
                            </h1>
                            <p className="text-muted text-sm">{t('settings.subtitle')}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleSaveAll}
                        disabled={saving !== null}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-lime-500/20 text-lime-400 hover:bg-lime-500/30 transition-colors disabled:opacity-50"
                    >
                        {saving === 'all' ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Save className="w-4 h-4" />
                        )}
                        Lưu Tất Cả
                    </button>
                </div>

                {/* Messages */}
                {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <span className="text-red-400">{error}</span>
                    </div>
                )}
                {success && (
                    <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span className="text-green-400">{success}</span>
                    </div>
                )}

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-lime-400" />
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {/* Withdrawal Settings */}
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <DollarSign className="w-5 h-5 text-lime-400" />
                                    Cài Đặt Rút Tiền
                                </h2>
                                <button
                                    onClick={() => handleSave('withdrawal_limits')}
                                    disabled={saving !== null}
                                    className="text-sm text-lime-400 hover:underline disabled:opacity-50"
                                >
                                    {saving === 'withdrawal_limits' ? 'Đang lưu...' : 'Lưu'}
                                </button>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="text-sm text-muted block mb-2">Tối Thiểu ($)</label>
                                    <input
                                        type="number"
                                        value={settings.withdrawal_limits.min}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            withdrawal_limits: { ...settings.withdrawal_limits, min: Number(e.target.value) }
                                        })}
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm text-muted block mb-2">Tối Đa ($)</label>
                                    <input
                                        type="number"
                                        value={settings.withdrawal_limits.max}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            withdrawal_limits: { ...settings.withdrawal_limits, max: Number(e.target.value) }
                                        })}
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm text-muted block mb-2">Phí ($)</label>
                                    <input
                                        type="number"
                                        value={settings.withdrawal_limits.fee}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            withdrawal_limits: { ...settings.withdrawal_limits, fee: Number(e.target.value) }
                                        })}
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Platform Fee */}
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <Globe className="w-5 h-5 text-cyan-400" />
                                    Phí Nền Tảng
                                </h2>
                                <button
                                    onClick={() => handleSave('platform_fee')}
                                    disabled={saving !== null}
                                    className="text-sm text-lime-400 hover:underline disabled:opacity-50"
                                >
                                    {saving === 'platform_fee' ? 'Đang lưu...' : 'Lưu'}
                                </button>
                            </div>
                            <div className="max-w-xs">
                                <label className="text-sm text-muted block mb-2">Tỷ Lệ Phí (%)</label>
                                <input
                                    type="number"
                                    value={settings.platform_fee.percent}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        platform_fee: { percent: Number(e.target.value) }
                                    })}
                                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                                />
                            </div>
                        </div>

                        {/* Referral Bonus */}
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <Gift className="w-5 h-5 text-pink-400" />
                                    Thưởng Giới Thiệu
                                </h2>
                                <button
                                    onClick={() => handleSave('referral_bonus')}
                                    disabled={saving !== null}
                                    className="text-sm text-lime-400 hover:underline disabled:opacity-50"
                                >
                                    {saving === 'referral_bonus' ? 'Đang lưu...' : 'Lưu'}
                                </button>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="max-w-xs">
                                    <label className="text-sm text-muted block mb-2">Tỷ Lệ Thưởng (%)</label>
                                    <input
                                        type="number"
                                        value={settings.referral_bonus.percent}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            referral_bonus: { ...settings.referral_bonus, percent: Number(e.target.value) }
                                        })}
                                        className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-lime-400/50 outline-none"
                                    />
                                </div>
                                <label className="flex items-center gap-2 cursor-pointer mt-6">
                                    <input
                                        type="checkbox"
                                        checked={settings.referral_bonus.enabled}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            referral_bonus: { ...settings.referral_bonus, enabled: e.target.checked }
                                        })}
                                        className="w-5 h-5 rounded accent-lime-400"
                                    />
                                    <span>Bật Chương Trình Giới Thiệu</span>
                                </label>
                            </div>
                        </div>

                        {/* Access Control */}
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <Shield className="w-5 h-5 text-cyan-400" />
                                    Kiểm Soát Truy Cập
                                </h2>
                                <button
                                    onClick={() => handleSave('access_control')}
                                    disabled={saving !== null}
                                    className="text-sm text-lime-400 hover:underline disabled:opacity-50"
                                >
                                    {saving === 'access_control' ? 'Đang lưu...' : 'Lưu'}
                                </button>
                            </div>
                            <div className="space-y-4">
                                <label className="flex items-center justify-between p-4 rounded-lg bg-white/5 cursor-pointer">
                                    <div>
                                        <p className="font-medium">Cho Phép Đăng Ký Mới</p>
                                        <p className="text-sm text-muted">Cho phép người dùng mới đăng ký</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={settings.access_control.enable_signups}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            access_control: { ...settings.access_control, enable_signups: e.target.checked }
                                        })}
                                        className="w-5 h-5 rounded accent-lime-400"
                                    />
                                </label>
                                <label className="flex items-center justify-between p-4 rounded-lg bg-white/5 cursor-pointer">
                                    <div>
                                        <p className="font-medium text-red-400">Chế Độ Bảo Trì</p>
                                        <p className="text-sm text-muted">Tạm tắt nền tảng cho người dùng</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={settings.access_control.maintenance_mode}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            access_control: { ...settings.access_control, maintenance_mode: e.target.checked }
                                        })}
                                        className="w-5 h-5 rounded accent-red-400"
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Notification Settings */}
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <Bell className="w-5 h-5 text-yellow-400" />
                                    Cài Đặt Thông Báo
                                </h2>
                                <button
                                    onClick={() => handleSave('notification_settings')}
                                    disabled={saving !== null}
                                    className="text-sm text-lime-400 hover:underline disabled:opacity-50"
                                >
                                    {saving === 'notification_settings' ? 'Đang lưu...' : 'Lưu'}
                                </button>
                            </div>
                            <div className="space-y-4">
                                <label className="flex items-center justify-between p-4 rounded-lg bg-white/5 cursor-pointer">
                                    <div>
                                        <p className="font-medium">Email Khi Rút Tiền</p>
                                        <p className="text-sm text-muted">Gửi email khi có yêu cầu rút tiền</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={settings.notification_settings.email_on_withdrawal}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            notification_settings: { ...settings.notification_settings, email_on_withdrawal: e.target.checked }
                                        })}
                                        className="w-5 h-5 rounded accent-lime-400"
                                    />
                                </label>
                                <label className="flex items-center justify-between p-4 rounded-lg bg-white/5 cursor-pointer">
                                    <div>
                                        <p className="font-medium">Email Khi Người Dùng Mới</p>
                                        <p className="text-sm text-muted">Gửi email khi có người dùng mới đăng ký</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={settings.notification_settings.email_on_new_user}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            notification_settings: { ...settings.notification_settings, email_on_new_user: e.target.checked }
                                        })}
                                        className="w-5 h-5 rounded accent-lime-400"
                                    />
                                </label>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
