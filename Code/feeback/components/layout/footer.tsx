'use client';

import { Link } from '@/i18n/routing';
import { Github, Twitter, Linkedin } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function Footer() {
    const t = useTranslations('footer');

    const FOOTER_LINKS = {
        [t('product')]: [
            { label: t('exchanges'), href: '/exchanges' },
            { label: t('cryptoRebates'), href: '/crypto-rebates' },
            { label: t('forexRebates'), href: '/forex-rebates' },
            { label: t('blog'), href: '/blog' },
        ],
        [t('company')]: [
            { label: t('about'), href: '/about' },
            { label: t('contactLink'), href: '/contact' },
            { label: t('careers'), href: '/careers' },
        ],
        [t('legal')]: [
            { label: t('privacyPolicy'), href: '/privacy' },
            { label: t('termsOfService'), href: '/terms' },
            { label: t('cookiePolicy'), href: '/cookies' },
        ],
    };

    return (
        <footer className="global-footer border-t border-white/10 bg-black/40 backdrop-blur-xl">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    {/* Brand */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center shadow-lg shadow-lime-400/50">
                                <span className="text-black font-bold text-lg">F</span>
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-lime-400">
                                FeeRebates
                            </span>
                        </div>
                        <p className="text-sm text-muted mb-4">
                            {t('tagline')}
                        </p>
                        <div className="flex gap-3">
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Follow us on Twitter"
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                            >
                                <Twitter className="w-5 h-5" aria-hidden="true" />
                            </a>
                            <a
                                href="https://github.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="View our GitHub"
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                            >
                                <Github className="w-5 h-5" aria-hidden="true" />
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Connect on LinkedIn"
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                            >
                                <Linkedin className="w-5 h-5" aria-hidden="true" />
                            </a>
                        </div>
                    </div>

                    {/* Links */}
                    {Object.entries(FOOTER_LINKS).map(([category, links]) => (
                        <div key={category}>
                            <h3 className="font-semibold mb-4">{category}</h3>
                            <ul className="space-y-2">
                                {links.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted hover:text-lime-400 transition-colors"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-muted">
                        {t('copyright')}
                    </p>
                    <div className="flex gap-6 text-sm text-muted">
                        <Link href="/sitemap" className="hover:text-lime-400 transition-colors">
                            {t('sitemap')}
                        </Link>
                        <Link href="/status" className="hover:text-lime-400 transition-colors">
                            {t('status')}
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
