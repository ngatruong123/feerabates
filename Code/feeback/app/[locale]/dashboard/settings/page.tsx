'use client';

import { useState, useCallback } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';
import { User, Lock, Bell, Shield, Globe, Check, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock user data
const MOCK_USER = {
    firstName: 'Nga',
    lastName: 'Trương',
    email: 'nga.truong@email.com',
    phone: '+84 123 456 789',
    emailVerified: true,
    twoFactorEnabled: false,
    language: 'vi',
    notifications: {
        email: true,
        push: false,
        rebateAlerts: true,
        withdrawalAlerts: true,
        marketingEmails: false,
    }
};

export default function SettingsPage() {
    const t = useTranslations('dashboard.settings');
    const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
    const [showPassword, setShowPassword] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    // Form states
    const [profile, setProfile] = useState({
        firstName: MOCK_USER.firstName,
        lastName: MOCK_USER.lastName,
        phone: MOCK_USER.phone,
    });

    const [notifications, setNotifications] = useState(MOCK_USER.notifications);

    const handleSave = useCallback(async () => {
        setIsSaving(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    }, []);

    const tabs = [
        { id: 'profile', label: t('tabs.profile'), icon: User },
        { id: 'security', label: t('tabs.security'), icon: Lock },
        { id: 'notifications', label: t('tabs.notifications'), icon: Bell },
    ];

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
                    <p className="text-muted">{t('subtitle')}</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 border-b border-white/10 overflow-x-auto">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as typeof activeTab)}
                            className={cn(
                                "flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap",
                                activeTab === tab.id
                                    ? "border-lime-400 text-lime-400"
                                    : "border-transparent text-muted hover:text-white"
                            )}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="space-y-6">
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
                            <h3 className="font-bold">{t('profile.title')}</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-muted mb-2">{t('profile.firstName')}</label>
                                    <input
                                        type="text"
                                        value={profile.firstName}
                                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-muted mb-2">{t('profile.lastName')}</label>
                                    <input
                                        type="text"
                                        value={profile.lastName}
                                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-muted mb-2">{t('profile.email')}</label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="email"
                                        value={MOCK_USER.email}
                                        disabled
                                        className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-muted cursor-not-allowed"
                                    />
                                    {MOCK_USER.emailVerified && (
                                        <span className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-400/10 text-green-400 text-sm">
                                            <Check className="w-4 h-4" />
                                            {t('profile.verified')}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-muted mb-2">{t('profile.phone')}</label>
                                <input
                                    type="tel"
                                    value={profile.phone}
                                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                        >
                            {saved ? (
                                <>
                                    <Check className="w-5 h-5" />
                                    {t('saved')}
                                </>
                            ) : isSaving ? (
                                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                            ) : (
                                t('save')
                            )}
                        </button>
                    </div>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                    <div className="space-y-6">
                        {/* Change Password */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
                            <h3 className="font-bold">{t('security.changePassword')}</h3>

                            <div>
                                <label className="block text-sm text-muted mb-2">{t('security.currentPassword')}</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-muted mb-2">{t('security.newPassword')}</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-muted mb-2">{t('security.confirmPassword')}</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                />
                            </div>

                            <button className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors font-semibold">
                                {t('security.updatePassword')}
                            </button>
                        </div>

                        {/* Two-Factor Authentication */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-lime-400/10 flex items-center justify-center">
                                        <Shield className="w-6 h-6 text-lime-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold">{t('security.twoFactor')}</h3>
                                        <p className="text-sm text-muted">{t('security.twoFactorDesc')}</p>
                                    </div>
                                </div>
                                <button
                                    className={cn(
                                        "px-4 py-2 rounded-lg font-semibold transition-colors",
                                        MOCK_USER.twoFactorEnabled
                                            ? "bg-red-400/10 text-red-400 hover:bg-red-400/20"
                                            : "bg-lime-400/10 text-lime-400 hover:bg-lime-400/20"
                                    )}
                                >
                                    {MOCK_USER.twoFactorEnabled ? t('security.disable') : t('security.enable')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Notifications Tab */}
                {activeTab === 'notifications' && (
                    <div className="space-y-6">
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
                            <h3 className="font-bold">{t('notifications.title')}</h3>

                            {Object.entries(notifications).map(([key, value]) => (
                                <div key={key} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                                    <div>
                                        <p className="font-medium">{t(`notifications.${key}`)}</p>
                                        <p className="text-sm text-muted">{t(`notifications.${key}Desc`)}</p>
                                    </div>
                                    <button
                                        onClick={() => setNotifications({ ...notifications, [key]: !value })}
                                        className={cn(
                                            "relative w-12 h-6 rounded-full transition-colors",
                                            value ? "bg-lime-400" : "bg-white/20"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                                                value ? "left-7" : "left-1"
                                            )}
                                        />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                        >
                            {saved ? (
                                <>
                                    <Check className="w-5 h-5" />
                                    {t('saved')}
                                </>
                            ) : isSaving ? (
                                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                            ) : (
                                t('save')
                            )}
                        </button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
