'use client';

import { useState, useCallback, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';
import { User, Lock, Bell, Shield, Check, Eye, EyeOff, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useProfileContext } from '@/contexts/ProfileContext';
import { useAuth } from '@/hooks/useAuth';
import * as api from '@/lib/api';

export default function SettingsPage() {
    const t = useTranslations('dashboard.settings');
    const { updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
    const [showPassword, setShowPassword] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    // Password form state
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [passwordUpdated, setPasswordUpdated] = useState(false);
    const [passwordError, setPasswordError] = useState<string | null>(null);

    // Shared profile context (syncs with navbar)
    const { profile: profileData, loading, error, refresh, updateProfile: contextUpdateProfile } = useProfileContext();

    // Form states
    const [profile, setProfile] = useState({
        firstName: '',
        lastName: '',
        phone: '',
    });

    const [notifications, setNotifications] = useState({
        email: true,
        push: false,
        rebateAlerts: true,
        withdrawalAlerts: true,
        marketingEmails: false,
    });

    // Update form when profile data loads
    useEffect(() => {
        if (profileData) {
            setProfile({
                firstName: profileData.first_name || '',
                lastName: profileData.last_name || '',
                phone: profileData.phone_number || '',
            });
        }
    }, [profileData]);

    const handlePasswordUpdate = useCallback(async () => {
        setIsUpdatingPassword(true);
        setPasswordError(null);

        // Validation
        if (!passwordForm.currentPassword || !passwordForm.newPassword) {
            setPasswordError('Please fill in all password fields');
            setIsUpdatingPassword(false);
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('New passwords do not match');
            setIsUpdatingPassword(false);
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters');
            setIsUpdatingPassword(false);
            return;
        }

        try {
            const result = await api.updatePassword({
                current_password: passwordForm.currentPassword,
                new_password: passwordForm.newPassword,
            });

            if (result.error) {
                throw new Error(result.error);
            }

            setPasswordUpdated(true);
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setPasswordUpdated(false), 3000);
        } catch (err) {
            setPasswordError(err instanceof Error ? err.message : 'Failed to update password');
        } finally {
            setIsUpdatingPassword(false);
        }
    }, [passwordForm]);

    const handleSave = useCallback(async () => {
        setIsSaving(true);
        setSaveError(null);

        try {
            // Use shared context update (updates both API and local state)
            await contextUpdateProfile({
                first_name: profile.firstName,
                last_name: profile.lastName,
                phone_number: profile.phone,
            });

            // Update auth context too
            updateUser({ full_name: `${profile.firstName} ${profile.lastName}`.trim() });

            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (err) {
            setSaveError(err instanceof Error ? err.message : 'Failed to save');
        } finally {
            setIsSaving(false);
        }
    }, [profile, contextUpdateProfile, updateUser]);

    const tabs = [
        { id: 'profile', label: t('tabs.profile'), icon: User },
        { id: 'security', label: t('tabs.security'), icon: Lock },
        { id: 'notifications', label: t('tabs.notifications'), icon: Bell },
    ];

    // Loading state
    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-lime-400" />
                        <p className="text-muted">Loading settings...</p>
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
                            onClick={refresh}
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

    const userProfile = profileData as (typeof profileData & {
        current_tier?: {
            tier_name: string;
            rebate_boost_pct: number
        }
    });

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
                        <p className="text-muted">{t('subtitle')}</p>
                    </div>
                    <button
                        onClick={refresh}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                        title="Refresh"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </button>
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
                                        value={userProfile?.email || ''}
                                        disabled
                                        className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-muted cursor-not-allowed"
                                    />
                                    {userProfile?.email_verified && (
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

                            {/* VIP Tier Display */}
                            {userProfile?.current_tier && (
                                <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted">VIP Tier</p>
                                            <p className="text-xl font-bold text-purple-400">{userProfile.current_tier.tier_name}</p>
                                        </div>
                                        {userProfile.current_tier.rebate_boost_pct > 0 && (
                                            <div className="text-right">
                                                <p className="text-sm text-muted">Bonus</p>
                                                <p className="text-xl font-bold text-lime-400">+{userProfile.current_tier.rebate_boost_pct}%</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {saveError && (
                            <div className="p-4 rounded-xl bg-red-400/10 border border-red-400/20 text-red-400">
                                {saveError}
                            </div>
                        )}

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
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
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
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-muted mb-2">{t('security.confirmPassword')}</label>
                                <input
                                    type="password"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                />
                            </div>

                            {passwordError && (
                                <div className="p-3 rounded-lg bg-red-400/10 border border-red-400/20 text-red-400 text-sm">
                                    {passwordError}
                                </div>
                            )}

                            {passwordUpdated && (
                                <div className="p-3 rounded-lg bg-green-400/10 border border-green-400/20 text-green-400 text-sm flex items-center gap-2">
                                    <Check className="w-4 h-4" />
                                    Password updated successfully!
                                </div>
                            )}

                            <button
                                onClick={handlePasswordUpdate}
                                disabled={isUpdatingPassword}
                                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors font-semibold disabled:opacity-50 flex items-center gap-2"
                            >
                                {isUpdatingPassword ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : passwordUpdated ? (
                                    <Check className="w-5 h-5" />
                                ) : null}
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
                                <button className="px-4 py-2 rounded-lg font-semibold bg-lime-400/10 text-lime-400 hover:bg-lime-400/20 transition-colors">
                                    {t('security.enable')}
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
