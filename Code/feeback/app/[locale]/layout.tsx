import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '../globals.css';
import { Navbar, Footer, ConditionalLayout } from '@/components/layout';
import { LazyMotion, domAnimation } from '@/lib/motion';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { use } from 'react';
import { AuthProvider } from '@/hooks/useAuth';

// Optimize fonts with next/font - eliminates render-blocking requests
const inter = Inter({
    subsets: ['latin', 'vietnamese'],
    display: 'swap',
    variable: '--font-inter',
    preload: true,
});

const jetbrainsMono = JetBrains_Mono({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-mono',
    preload: false, // Secondary font, don't preload
});

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://gleaming-begonia-816c08.netlify.app';

export const metadata: Metadata = {
    metadataBase: new URL(BASE_URL),
    title: {
        default: 'FeeBack - Track Every Fee, Maximize Every Rebate',
        template: '%s | FeeBack',
    },
    description: 'The only crypto rebate platform with real-time analytics, transparent calculations, and automatic sync. Get up to 40% of your trading fees back from Binance, OKX, Bybit, and more.',
    keywords: [
        'crypto rebate',
        'trading rebate',
        'binance rebate',
        'okx rebate',
        'bybit rebate',
        'crypto cashback',
        'trading fees',
        'hoàn phí giao dịch',
        'hoàn phí crypto',
    ],
    authors: [{ name: 'FeeBack Team' }],
    creator: 'FeeBack',
    publisher: 'FeeBack',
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
        siteName: 'FeeBack',
        title: 'FeeBack - Track Every Fee, Maximize Every Rebate',
        description: 'Get up to 40% of your trading fees back from top crypto exchanges. Real-time tracking, transparent calculations, automatic payouts.',
        images: [
            {
                url: '/og-image.png',
                width: 1200,
                height: 630,
                alt: 'FeeBack - Crypto Rebate Platform',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'FeeBack - Track Every Fee, Maximize Every Rebate',
        description: 'Get up to 40% of your trading fees back from top crypto exchanges.',
        images: ['/og-image.png'],
        creator: '@feeback',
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
                                <main id="main-content">
                                    {children}
                                </main>
                            </ConditionalLayout>
                        </LazyMotion>
                    </AuthProvider>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}

