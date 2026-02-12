'use client';

import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { NotificationBell } from '@/components/notifications';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/useAuth';
import { useWallet } from '@/hooks/useApi';
import { useProfileContext } from '@/contexts/ProfileContext';

export function DashboardHeader() {
    const t = useTranslations('dashboard.header');
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    // Get real user from auth context
    const { user, signout } = useAuth();

    // Get real wallet balance
    const { data: wallet } = useWallet();

    // Get shared profile from context (syncs across all components)
    const { profile } = useProfileContext();

    // Use profile name from shared context, fallback to JWT, then email
    const walletData = wallet as Record<string, unknown> | null;
    const displayUser = {
        name: profile?.full_name || profile?.first_name || user?.full_name || user?.email?.split('@')[0] || 'User',
        email: user?.email || '',
        avatar: '👨‍💼',
        balance: (walletData?.available as number) || 0
    };

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const handleLogoutConfirm = () => {
        signout();
        window.location.href = '/login';
    };

    return (
        <>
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

                        {/* Notifications - using real NotificationBell component */}
                        <NotificationBell />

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
                                onClick={handleLogoutClick}
                                className="p-2 rounded-lg hover:bg-white/5 text-muted hover:text-red-400 transition-all"
                                title={t('logout')}
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Logout Confirmation Modal */}
            <ConfirmModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogoutConfirm}
                title={t('logoutConfirmTitle') || 'Đăng xuất'}
                message={t('logoutConfirmMessage') || 'Bạn có chắc chắn muốn đăng xuất khỏi tài khoản?'}
                confirmText={t('logoutConfirmButton') || 'Đăng xuất'}
                cancelText={t('logoutCancelButton') || 'Hủy'}
                variant="danger"
            />
        </>
    );
}
