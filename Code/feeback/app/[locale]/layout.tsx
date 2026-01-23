import type { Metadata } from 'next';
import '../globals.css';
import { Navbar, Footer, ConditionalLayout } from '@/components/layout';
import { LazyMotion, domAnimation } from '@/lib/motion';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { use } from 'react';
import { AuthProvider } from '@/hooks/useAuth';

export const metadata: Metadata = {
    title: 'FeeBack - Track Every Fee, Maximize Every Rebate',
    description: 'The only crypto rebate platform with real-time analytics, transparent calculations, and automatic sync. Get your trading fees back automatically.',
};

export default function LocaleLayout({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    // Use React.use() to unwrap the promise - this prevents hydration mismatch
    const { locale } = use(params);
    const messagesPromise = getMessages({ locale });

    return (
        <html lang={locale} suppressHydrationWarning>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600;700&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body className="antialiased" suppressHydrationWarning>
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
