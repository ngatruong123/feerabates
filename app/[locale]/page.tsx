import dynamic from 'next/dynamic';
import { HeroSection } from '@/components/landing/hero-section';

// Critical above-the-fold - Load first
const RealTimeRebateTicker = dynamic(() => import('@/components/landing/real-time-rebate-ticker').then(mod => ({ default: mod.RealTimeRebateTicker })), {
    loading: () => <div className="h-32 animate-pulse bg-white/5 rounded-lg" />
});

const PartnerShowcaseEnhanced = dynamic(() => import('@/components/landing/partner-showcase-enhanced').then(mod => ({ default: mod.PartnerShowcaseEnhanced })), {
    loading: () => <div className="h-48 animate-pulse bg-white/5 rounded-lg" />
});

// Below-the-fold sections - Lazy loaded
const WhatIsRebateEnhanced = dynamic(() => import('@/components/landing/what-is-rebate-enhanced').then(mod => ({ default: mod.WhatIsRebateEnhanced })), {
    loading: () => <div className="h-96 animate-pulse bg-white/5 rounded-lg" />
});

const PlatformStatsSection = dynamic(() => import('@/components/landing/platform-stats-section').then(mod => ({ default: mod.PlatformStatsSection })), {
    loading: () => <div className="h-64 animate-pulse bg-white/5 rounded-lg" />
});

const ExchangeListSection = dynamic(() => import('@/components/landing/exchange-list-section').then(mod => ({ default: mod.ExchangeListSection })), {
    loading: () => <div className="h-96 animate-pulse bg-white/5 rounded-lg" />
});

const FaqSection = dynamic(() => import('@/components/landing/faq-section').then(mod => ({ default: mod.FaqSection })), {
    loading: () => <div className="h-96 animate-pulse bg-white/5 rounded-lg" />
});

const OnboardingStepsSection = dynamic(() => import('@/components/landing/onboarding-steps-section').then(mod => ({ default: mod.OnboardingStepsSection })), {
    loading: () => <div className="h-96 animate-pulse bg-white/5 rounded-lg" />
});

const SuccessStories = dynamic(() => import('@/components/landing/success-stories').then(mod => ({ default: mod.SuccessStories })), {
    loading: () => <div className="h-96 animate-pulse bg-white/5 rounded-lg" />
});

// JSON-LD Structured Data for SEO
const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'Organization',
            '@id': 'https://gleaming-begonia-816c08.netlify.app/#organization',
            name: 'Trading Heist',
            url: 'https://gleaming-begonia-816c08.netlify.app',
            logo: {
                '@type': 'ImageObject',
                url: 'https://gleaming-begonia-816c08.netlify.app/logo.png',
            },
            sameAs: [
                'https://twitter.com/tradingheist',
                'https://github.com/tradingheist',
            ],
            description: 'Trading Heist is the leading crypto rebate platform helping traders reclaim up to 40% of trading fees from Binance, OKX, Bybit, Bitget, MEXC and more.',
        },
        {
            '@type': 'WebSite',
            '@id': 'https://gleaming-begonia-816c08.netlify.app/#website',
            url: 'https://gleaming-begonia-816c08.netlify.app',
            name: 'Trading Heist',
            publisher: {
                '@id': 'https://gleaming-begonia-816c08.netlify.app/#organization',
            },
            inLanguage: ['en', 'vi'],
        },
        {
            '@type': 'WebPage',
            '@id': 'https://gleaming-begonia-816c08.netlify.app/#webpage',
            url: 'https://gleaming-begonia-816c08.netlify.app',
            name: 'Trading Heist - Crypto Trading Rebates | Get Up to 40% Fees Back',
            isPartOf: {
                '@id': 'https://gleaming-begonia-816c08.netlify.app/#website',
            },
            about: {
                '@id': 'https://gleaming-begonia-816c08.netlify.app/#organization',
            },
            description: 'Get up to 40% of your crypto trading fees back from Binance, OKX, Bybit, Bitget, MEXC and more. Real-time rebate analytics, transparent calculations, automatic payouts.',
        },
    ],
};

export default function HomePage() {
    return (
        <>
            {/* JSON-LD Structured Data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <div className="relative">
                {/* Hero Section */}
                <HeroSection />

                {/* Live Rebate Ticker */}
                <RealTimeRebateTicker />

                {/* Partner Showcase */}
                <PartnerShowcaseEnhanced />

                {/* What is a Trading Rebate */}
                <WhatIsRebateEnhanced />

                {/* Exchange List */}
                <ExchangeListSection />

                {/* Success Stories */}
                <SuccessStories />

                {/* Platform Stats */}
                <PlatformStatsSection />

                {/* Onboarding Steps */}
                <OnboardingStepsSection />

                {/* Call to Action */}
                {/* <CTASection /> */}

                {/* FAQ */}
                <FaqSection />
            </div>
        </>
    );
}
