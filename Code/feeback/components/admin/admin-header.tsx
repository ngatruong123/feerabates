'use client';

import { Link } from '@/i18n/routing';
import { useProfileContext } from '@/contexts/ProfileContext';
import { Bell, LogOut } from 'lucide-react';
import { clearTokens } from '@/lib/api';
import { useRouter } from '@/i18n/routing';

export function AdminHeader() {
    const { profile } = useProfileContext();
    const router = useRouter();

    const handleLogout = () => {
        clearTokens();
        router.push('/');
    };

    return (
        <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-lg border-b border-orange-500/20">
            <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
                {/* Left side - spacer for mobile menu button */}
                <div className="lg:hidden w-12" />

                {/* Title */}
                <div className="hidden lg:block">
                    <h1 className="text-lg font-semibold text-orange-400">Admin Control Panel</h1>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-4">
                    {/* Notifications */}
                    <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
                        <Bell className="w-5 h-5 text-muted" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-orange-400 rounded-full" />
                    </button>

                    {/* User Profile */}
                    <div className="flex items-center gap-3">
                        <div className="hidden sm:block text-right">
                            <p className="text-sm font-medium">{profile?.full_name || 'Admin'}</p>
                            <p className="text-xs text-orange-400">Administrator</p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                            <span className="text-white font-bold text-sm">
                                {(profile?.full_name || profile?.email || 'A').charAt(0).toUpperCase()}
                            </span>
                        </div>
                    </div>

                    {/* Logout */}
                    <button
                        onClick={handleLogout}
                        className="p-2 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition-colors"
                        title="Logout"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </header>
    );
}
