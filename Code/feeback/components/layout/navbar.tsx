'use client';

import { useState, useMemo, useCallback } from 'react';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { Menu, X, LayoutDashboard } from 'lucide-react';
import { motion } from '@/lib/motion';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/useAuth';

export function Navbar() {
    const t = useTranslations('nav');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const { isAuthenticated, isLoading } = useAuth();

    // Memoize nav links to prevent recreation on every render
    const NAV_LINKS = useMemo(() => [
        { href: '/exchanges', label: t('exchanges') },
        { href: '/crypto-rebates', label: t('cryptoRebates') },
        { href: '/forex-rebates', label: t('forexRebates') },
        { href: '/how-it-works', label: t('howItWorks') },
        { href: '/blog', label: t('blog') },
        { href: '/about', label: t('about') },
    ], [t]);

    // Memoize active check function
    const isActive = useCallback((href: string) => {
        if (href === '/') return pathname === '/';
        return pathname?.startsWith(href);
    }, [pathname]);

    return (
        <nav className="global-navbar sticky top-0 z-50 border-b border-lime-400/20 bg-black/20 backdrop-blur-xl">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo with Breathing Glow */}
                    <Link href="/" className="relative group">
                        <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-cyan-400/20 to-lime-400/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500" />
                        <div className="relative flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center shadow-lg shadow-lime-400/50">
                                <span className="text-black font-bold text-lg">F</span>
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-lime-400">
                                FeeBack
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-8">
                        {NAV_LINKS.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                prefetch={true}
                                className={cn(
                                    'text-sm font-medium transition-colors relative group',
                                    isActive(link.href)
                                        ? 'text-lime-400'
                                        : 'text-muted hover:text-foreground'
                                )}
                            >
                                {link.label}
                                {isActive(link.href) && (
                                    <motion.div
                                        layoutId="navbar-indicator"
                                        className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-lime-400"
                                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                            </Link>
                        ))}
                    </div>

                    {/* CTA Buttons - Desktop */}
                    <div className="hidden md:flex items-center gap-4">
                        <LanguageSwitcher />
                        {!isLoading && (
                            isAuthenticated ? (
                                <Link href="/dashboard">
                                    <Button size="sm" className="btn-neon-gradient flex items-center gap-2">
                                        <LayoutDashboard className="w-4 h-4" />
                                        {t('dashboard') || 'Dashboard'}
                                    </Button>
                                </Link>
                            ) : (
                                <>
                                    <Link href="/login">
                                        <Button variant="ghost" size="sm">
                                            {t('login')}
                                        </Button>
                                    </Link>
                                    <Link href="/signup">
                                        <Button size="sm" className="btn-neon-gradient">
                                            {t('getStarted')}
                                        </Button>
                                    </Link>
                                </>
                            )
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="md:hidden border-t border-white/10 bg-black/40 backdrop-blur-xl"
                >
                    <div className="px-4 py-6 space-y-4">
                        {NAV_LINKS.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={cn(
                                    'block py-2 text-base font-medium transition-colors',
                                    isActive(link.href)
                                        ? 'text-lime-400'
                                        : 'text-muted hover:text-foreground'
                                )}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <div className="pt-4 space-y-2 border-t border-white/10">
                            <div className="mb-3">
                                <LanguageSwitcher />
                            </div>
                            {!isLoading && (
                                isAuthenticated ? (
                                    <Link href="/dashboard" className="block" onClick={() => setMobileMenuOpen(false)}>
                                        <Button size="sm" className="btn-neon-gradient w-full flex items-center justify-center gap-2">
                                            <LayoutDashboard className="w-4 h-4" />
                                            {t('dashboard') || 'Dashboard'}
                                        </Button>
                                    </Link>
                                ) : (
                                    <>
                                        <Link href="/login" className="block" onClick={() => setMobileMenuOpen(false)}>
                                            <Button variant="ghost" size="sm" className="w-full">
                                                {t('login')}
                                            </Button>
                                        </Link>
                                        <Link href="/signup" className="block" onClick={() => setMobileMenuOpen(false)}>
                                            <Button size="sm" className="btn-neon-gradient w-full">
                                                {t('getStarted')}
                                            </Button>
                                        </Link>
                                    </>
                                )
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </nav>
    );
}

