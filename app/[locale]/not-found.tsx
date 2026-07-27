'use client';

import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

export default function NotFound() {
    const t = useTranslations('notFound');

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-black via-zinc-900 to-black font-sans">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-lime-400/10 rounded-full blur-2xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-2xl" />
            </div>

            <div className="relative text-center space-y-6 max-w-md mx-auto">
                {/* 404 Number */}
                <div className="relative">
                    <h1 className="text-[150px] sm:text-[200px] font-black leading-none bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-lime-400 to-cyan-400">
                        404
                    </h1>
                    <div className="absolute inset-0 text-[150px] sm:text-[200px] font-black leading-none text-lime-400/20 blur-xl">
                        404
                    </div>
                </div>

                {/* Message */}
                <div className="space-y-3">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">
                        {t('title')}
                    </h2>
                    <p className="text-white/60 text-lg">
                        {t('description')}
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                    <Link
                        href="/"
                        className="px-8 py-3.5 bg-gradient-to-r from-cyan-400 to-lime-400 text-black font-semibold rounded-xl hover:shadow-lg hover:shadow-lime-400/25 transition-all duration-300 hover:scale-105"
                    >
                        {t('goHome')}
                    </Link>
                    <Link
                        href="/exchanges"
                        className="px-8 py-3.5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/5 hover:border-lime-400/50 transition-all duration-300"
                    >
                        {t('viewExchanges')}
                    </Link>
                </div>

                {/* Additional Help */}
                <p className="text-white/40 text-sm pt-6">
                    {t('needHelp')}{' '}
                    <a href="mailto:support@tradingheist.io" className="text-lime-400 hover:underline">
                        {t('contactSupport')}
                    </a>
                </p>
            </div>
        </div>
    );
}
