import dynamic from 'next/dynamic';
import { HeroSection } from '@/components/landing/hero-section';

// Lazy load below-the-fold sections for better performance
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

const CTASection = dynamic(() => import('@/components/landing/cta-section').then(mod => ({ default: mod.CTASection })), {
    loading: () => <div className="h-64 animate-pulse bg-white/5 rounded-lg" />
});

// Backcom.io-style enhanced components
const RealTimeRebateTicker = dynamic(() => import('@/components/landing/real-time-rebate-ticker').then(mod => ({ default: mod.RealTimeRebateTicker })), {
    loading: () => <div className="h-32 animate-pulse bg-white/5 rounded-lg" />
});

const OnboardingStepsSection = dynamic(() => import('@/components/landing/onboarding-steps-section').then(mod => ({ default: mod.OnboardingStepsSection })), {
    loading: () => <div className="h-96 animate-pulse bg-white/5 rounded-lg" />
});

const PartnerShowcaseEnhanced = dynamic(() => import('@/components/landing/partner-showcase-enhanced').then(mod => ({ default: mod.PartnerShowcaseEnhanced })), {
    loading: () => <div className="h-96 animate-pulse bg-white/5 rounded-lg" />
});

const SuccessStories = dynamic(() => import('@/components/landing/success-stories').then(mod => ({ default: mod.SuccessStories })), {
    loading: () => <div className="h-96 animate-pulse bg-white/5 rounded-lg" />
});

export default function HomePage() {
    return (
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
    );
}
