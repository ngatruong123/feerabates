'use client';

import { useState } from 'react';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    Link2,
    History,
    Wallet,
    Settings,
    Gift,
    X,
    Menu,
    Shield
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useAdmin } from '@/hooks/useAdmin';

export function DashboardSidebar() {
    const t = useTranslations('dashboard.sidebar');
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { isAdmin } = useAdmin();

    // Build navigation items dynamically based on user role
    const navItems = [
        { href: '/dashboard', icon: LayoutDashboard, labelKey: 'overview' },
        { href: '/dashboard/accounts', icon: Link2, labelKey: 'accounts' },
        { href: '/dashboard/history', icon: History, labelKey: 'history' },
        { href: '/dashboard/withdrawal', icon: Wallet, labelKey: 'withdrawal' },
        { href: '/dashboard/referrals', icon: Gift, labelKey: 'referrals' },
        { href: '/dashboard/settings', icon: Settings, labelKey: 'settings' },
        // Admin menu - only visible for admins
        ...(isAdmin ? [{ href: '/admin', icon: Shield, labelKey: 'admin', isSpecial: true }] : []),
    ];

    const isActive = (href: string) => {
        if (href === '/dashboard') return pathname === '/dashboard';
        if (href === '/admin') return pathname === '/admin' || pathname?.startsWith('/admin/');
        return pathname?.startsWith(href);
    };

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-40 p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                aria-label="Open menu"
            >
                <Menu className="w-6 h-6" />
            </button>

            {/* Mobile Backdrop */}
            {isMobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/80 z-40"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed top-0 left-0 z-50 h-full w-72",
                "bg-black/95 backdrop-blur-xl border-r border-white/10",
                "flex flex-col",
                "transition-transform duration-300",
                isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
            )}>
                {/* Logo */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <Link href="/dashboard" className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center shadow-lg shadow-lime-400/50">
                                <span className="text-black font-bold text-xl">F</span>
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-lime-400">
                                FeeRebates
                            </span>
                        </Link>

                        {/* Close button (mobile) */}
                        <button
                            onClick={() => setIsMobileOpen(false)}
                            className="lg:hidden p-2 hover:bg-white/5 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        const isSpecial = 'isSpecial' in item && item.isSpecial;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsMobileOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-xl",
                                    "transition-all duration-200 group relative",
                                    isSpecial && "border border-orange-400/30 bg-orange-400/5",
                                    active
                                        ? isSpecial
                                            ? "bg-orange-400/20 text-orange-400 border-orange-400/40"
                                            : "bg-lime-400/10 text-lime-400 border border-lime-400/20"
                                        : isSpecial
                                            ? "text-orange-400 hover:bg-orange-400/10"
                                            : "text-muted hover:text-foreground hover:bg-white/5"
                                )}
                            >
                                {/* Active indicator */}
                                {active && (
                                    <div className={cn(
                                        "absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r",
                                        isSpecial ? "bg-orange-400" : "bg-lime-400"
                                    )} />
                                )}

                                <Icon className={cn(
                                    "w-5 h-5 transition-transform",
                                    active ? "scale-110" : "group-hover:scale-105"
                                )} />

                                <span className="font-medium">
                                    {isSpecial ? 'Admin' : t(item.labelKey)}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-white/10">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-lime-400/10 to-cyan-400/10 border border-lime-400/20">
                        <p className="text-sm font-semibold text-lime-400 mb-1">
                            {t('upgradeTitle')}
                        </p>
                        <p className="text-xs text-muted mb-3">
                            {t('upgradeDesc')}
                        </p>
                        <button className="w-full px-4 py-2 rounded-lg bg-lime-400 text-black font-semibold text-sm hover:bg-lime-500 transition-colors">
                            {t('upgradeBtn')}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
