'use client';

import { useState } from 'react';
import { useProfileContext } from '@/contexts/ProfileContext';
import { Bell, LogOut } from 'lucide-react';
import { useRouter } from '@/i18n/routing';
import { useAuth } from '@/hooks/useAuth';
import { useTranslations } from 'next-intl';
import { ConfirmModal } from '@/components/ui/confirm-modal';

export function AdminHeader() {
    const t = useTranslations('admin.header');
    const { profile } = useProfileContext();
    const router = useRouter();
    const { signout } = useAuth();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const handleLogoutConfirm = () => {
        signout();
        router.push('/');
    };

    return (
        <>
            <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-lg border-b border-white/10">
                <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
                    {/* Left side - spacer for mobile menu button */}
                    <div className="lg:hidden w-12" />

                    {/* Title */}
                    <div className="hidden lg:block">
                        <h1 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-lime-400">
                            {t('title')}
                        </h1>
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-4">
                        {/* Notifications */}
                        <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
                            <Bell className="w-5 h-5 text-muted" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-lime-400 rounded-full" />
                        </button>

                        {/* User Profile */}
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-medium">{profile?.full_name || 'Admin'}</p>
                                <p className="text-xs text-lime-400">{t('administrator')}</p>
                            </div>
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center">
                                <span className="text-black font-bold text-sm">
                                    {(profile?.full_name || profile?.email || 'A').charAt(0).toUpperCase()}
                                </span>
                            </div>
                        </div>

                        {/* Logout */}
                        <button
                            onClick={handleLogoutClick}
                            className="p-2 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition-colors"
                            title={t('logout')}
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Logout Confirmation Modal */}
            <ConfirmModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogoutConfirm}
                title={t('logoutConfirmTitle') || 'Confirm Logout'}
                message={t('logoutConfirmMessage') || 'Are you sure you want to log out?'}
                confirmText={t('logoutConfirmButton') || 'Logout'}
                cancelText={t('logoutCancelButton') || 'Cancel'}
                variant="danger"
            />
        </>
    );
}
