'use client';

import { Bell, LogOut } from 'lucide-react';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWallet } from '@/hooks/useApi';
import { useProfileContext } from '@/contexts/ProfileContext';

export function DashboardHeader() {
    const t = useTranslations('dashboard.header');
    const [showNotifications, setShowNotifications] = useState(false);

    // Get real user from auth context
    const { user, signout } = useAuth();

    // Get real wallet balance
    const { data: wallet } = useWallet();

    // Get shared profile from context (syncs across all components)
    const { profile } = useProfileContext();

    // Use profile name from shared context, fallback to JWT, then email
    const displayUser = {
        name: profile?.full_name || profile?.first_name || user?.full_name || user?.email?.split('@')[0] || 'User',
        email: user?.email || '',
        avatar: '👨‍💼',
        balance: (wallet as any)?.available || 0
    };

    const handleLogout = () => {
        signout();
        window.location.href = '/login';
    };

    return (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-black/95 backdrop-blur-xl">
            <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                {/* Left: Page title will be added by individual pages */}
                <div className="flex-1" />

                {/* Right: Actions */}
                <div className="flex items-center gap-4">
                    {/* Balance */}
                    <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10">
                        <span className="text-sm text-muted">{t('balance')}:</span>
                        <span className="text-lg font-bold text-lime-400">
                            ${displayUser.balance.toFixed(2)}
                        </span>
                    </div>

                    {/* Language Switcher */}
                    <LanguageSwitcher />

                    {/* Notifications */}
                    <div className="relative">
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
                        >
                            <Bell className="w-5 h-5" />
                            {/* Notification badge */}
                            <span className="absolute top-1 right-1 w-2 h-2 bg-lime-400 rounded-full" />
                        </button>

                        {/* Notifications dropdown (placeholder) */}
                        {showNotifications && (
                            <div className="absolute right-0 top-full mt-2 w-80 p-4 rounded-xl bg-black/95 backdrop-blur-xl border border-white/10 shadow-2xl">
                                <p className="text-sm text-muted text-center">
                                    {t('noNotifications')}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* User Menu */}
                    <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                        <div className="hidden md:block text-right">
                            <p className="text-sm font-semibold">{displayUser.name}</p>
                            <p className="text-xs text-muted">{displayUser.email}</p>
                        </div>

                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-lime-400/20 to-cyan-400/20 flex items-center justify-center text-2xl border-2 border-lime-400/20">
                            {displayUser.avatar}
                        </div>

                        {/* Logout button */}
                        <button
                            onClick={handleLogout}
                            className="p-2 rounded-lg hover:bg-white/5 text-muted hover:text-red-400 transition-all"
                            title={t('logout')}
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
