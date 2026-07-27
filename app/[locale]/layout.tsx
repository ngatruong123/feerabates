import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '../globals.css';
import { Navbar, Footer, ConditionalLayout } from '@/components/layout';
import { LazyMotion, domAnimation } from '@/lib/motion';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { use } from 'react';
import { AuthProvider } from '@/hooks/useAuth';

// Inter - Most popular font for tech/fintech apps
const inter = Inter({
    subsets: ['latin', 'vietnamese'],
    display: 'swap',
    variable: '--font-sans',
    preload: true,
});

const jetbrainsMono = JetBrains_Mono({
    subsets: ['latin', 'vietnamese'],
    display: 'swap',
    variable: '--font-mono',
    preload: true,
});

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://gleaming-begonia-816c08.netlify.app';

export const metadata: Metadata = {
    metadataBase: new URL(BASE_URL),
    title: {
        default: 'Trading Heist - Crypto Trading Rebates | Get Up to 40% Fees Back',
        template: '%s | Trading Heist',
    },
    description: 'Trading Heist helps crypto traders reclaim up to 40% of trading fees from Binance, OKX, Bybit, Bitget, MEXC & more. Real-time rebate tracking, transparent calculations, automatic payouts.',
    keywords: [
        'crypto rebate',
        'trading rebate',
        'crypto trading rebate platform',
        'binance fee rebate',
        'okx fee rebate',
        'bybit fee rebate',
        'bitget rebate',
        'mexc rebate',
        'crypto cashback',
        'trading fee refund',
        'crypto fee discount',
        'trading heist',
        'hoàn phí giao dịch',
        'hoàn phí crypto',
        'hoàn phí sàn giao dịch',
    ],
    authors: [{ name: 'Trading Heist Team' }],
    creator: 'Trading Heist',
    publisher: 'Trading Heist',
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    openGraph: {
        type: 'website',
        locale: 'en_US',
        alternateLocale: 'vi_VN',
        url: BASE_URL,
        siteName: 'Trading Heist',
        title: 'Trading Heist - Crypto Trading Rebates | Get Up to 40% Fees Back',
        description: 'Trading Heist helps crypto traders reclaim up to 40% of trading fees from Binance, OKX, Bybit & more. Real-time tracking, automatic payouts.',
        images: [
            {
                url: '/og-image.png',
                width: 1200,
                height: 630,
                alt: 'Trading Heist - Crypto Rebate Platform',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Trading Heist - Crypto Trading Rebates | Get Up to 40% Fees Back',
        description: 'Trading Heist helps crypto traders reclaim up to 40% of trading fees from Binance, OKX, Bybit & more.',
        images: ['/og-image.png'],
        creator: '@tradingheist',
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        // Add your verification codes here when available
        // google: 'your-google-verification-code',
        // yandex: 'your-yandex-verification-code',
    },
    alternates: {
        canonical: BASE_URL,
        languages: {
            'en': `${BASE_URL}/en`,
            'vi': `${BASE_URL}/vi`,
        },
    },
    icons: {
        icon: '/favicon.ico',
        shortcut: '/favicon.ico',
        apple: '/apple-touch-icon.png',
    },
};

export default function LocaleLayout({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = use(params);
    const messagesPromise = getMessages({ locale });

    return (
        <html lang={locale} className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
            <head>
                {/* DNS prefetch for API calls */}
                <link rel="dns-prefetch" href="https://qxjwxnzmwolqyhcxwsfl.supabase.co" />
                <link rel="preconnect" href="https://qxjwxnzmwolqyhcxwsfl.supabase.co" crossOrigin="anonymous" />
            </head>
            <body className="font-sans antialiased" suppressHydrationWarning>
                {/* Skip to main content link for accessibility */}
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:bg-lime-400 focus:text-black focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold"
                >
                    Skip to main content
                </a>
                <NextIntlClientProvider messages={use(messagesPromise)} locale={locale}>
                    <AuthProvider>
                        <LazyMotion features={domAnimation} strict>
                            <ConditionalLayout
                                navbar={<Navbar />}
                                footer={<Footer />}
                            >
                                {children}
                            </ConditionalLayout>
                        </LazyMotion>
                    </AuthProvider>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}

