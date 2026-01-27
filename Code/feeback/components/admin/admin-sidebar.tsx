'use client';

import { useState } from 'react';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    Users,
    DollarSign,
    Building2,
    BarChart3,
    Settings,
    X,
    Menu,
    ArrowLeft,
    Shield
} from 'lucide-react';

const ADMIN_NAV_ITEMS = [
    { href: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { href: '/admin/users', icon: Users, label: 'Users' },
    { href: '/admin/payments', icon: DollarSign, label: 'Payments' },
    { href: '/admin/exchanges', icon: Building2, label: 'Exchanges' },
    { href: '/admin/reports', icon: BarChart3, label: 'Reports' },
    { href: '/admin/settings', icon: Settings, label: 'Settings' },
];

export function AdminSidebar() {
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const isActive = (href: string, exact = false) => {
        if (exact) return pathname === href || pathname === '/vi' + href || pathname === '/en' + href;
        return pathname?.includes(href);
    };

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-40 p-2 rounded-lg bg-orange-500/20 border border-orange-500/30 hover:bg-orange-500/30 transition-colors"
                aria-label="Open admin menu"
            >
                <Menu className="w-6 h-6 text-orange-400" />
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
                "bg-gradient-to-b from-gray-900 to-black backdrop-blur-xl border-r border-orange-500/20",
                "flex flex-col",
                "transition-transform duration-300",
                isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
            )}>
                {/* Logo */}
                <div className="p-6 border-b border-orange-500/20">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
                                <Shield className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <span className="text-lg font-bold text-orange-400">
                                    Admin Panel
                                </span>
                                <p className="text-xs text-muted">FeeBack Management</p>
                            </div>
                        </div>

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
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {ADMIN_NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href, item.exact);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsMobileOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-xl",
                                    "transition-all duration-200 group relative",
                                    active
                                        ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                                        : "text-muted hover:text-foreground hover:bg-white/5"
                                )}
                            >
                                {/* Active indicator */}
                                {active && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-orange-400 rounded-r" />
                                )}

                                <Icon className={cn(
                                    "w-5 h-5 transition-transform",
                                    active ? "scale-110" : "group-hover:scale-105"
                                )} />

                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer - Back to Dashboard */}
                <div className="p-4 border-t border-orange-500/20">
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-muted hover:text-foreground hover:bg-white/5 transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">Back to Dashboard</span>
                    </Link>
                </div>
            </aside>
        </>
    );
}
