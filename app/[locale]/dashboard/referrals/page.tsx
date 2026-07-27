'use client';

import { useState, useCallback } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';
import { Copy, Check, Gift, Users, TrendingUp, Share2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReferrals, ReferralItem } from '@/hooks/useApi';

export default function ReferralsPage() {
    const t = useTranslations('dashboard.referrals');
    const [copiedCode, setCopiedCode] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);

    // Get real referral data from API
    const { data: referralsData, loading } = useReferrals();

    const referralCode = referralsData?.referral_code || '';
    const referralLink = referralsData?.referral_link || '';
    const stats = referralsData?.stats || {
        total_referrals: 0,
        active_referrals: 0,
        total_earnings: 0,
        pending_earnings: 0,
        commission_rate: 20,
    };
    const referralsList = referralsData?.referrals || [];

    const handleCopyCode = useCallback(async () => {
        if (!referralCode) return;
        await navigator.clipboard.writeText(referralCode);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    }, [referralCode]);

    const handleCopyLink = useCallback(async () => {
        if (!referralLink) return;
        await navigator.clipboard.writeText(referralLink);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
    }, [referralLink]);

    const handleShare = useCallback(async () => {
        if (navigator.share && referralLink) {
            try {
                await navigator.share({
                    title: 'Join Trading Heist',
                    text: 'Get cashback on your crypto trading fees!',
                    url: referralLink,
                });
            } catch {
                // User cancelled or share failed
            }
        } else {
            handleCopyLink();
        }
    }, [handleCopyLink, referralLink]);

    // Loading state
    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-lime-400" />
                        <p className="text-muted">Loading referral info...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
                    <p className="text-muted">{t('subtitle')}</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 rounded-xl bg-gradient-to-br from-lime-400/10 to-lime-400/5 border border-lime-400/20">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-lime-400/20 flex items-center justify-center">
                                <Gift className="w-5 h-5 text-lime-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.totalEarnings')}</p>
                                <p className="text-2xl font-bold text-lime-400">${stats.total_earnings?.toFixed(2) || '0.00'}</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-cyan-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.pending')}</p>
                                <p className="text-2xl font-bold">${stats.pending_earnings?.toFixed(2) || '0.00'}</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                                <Users className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.totalReferrals')}</p>
                                <p className="text-2xl font-bold">{stats.total_referrals || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-green-400/10 flex items-center justify-center">
                                <Check className="w-5 h-5 text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('stats.active')}</p>
                                <p className="text-2xl font-bold">{stats.active_referrals || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Referral Code & Link */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Referral Code */}
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold">{t('yourCode')}</h3>
                            <span className="px-2.5 py-1 rounded-full bg-lime-400/10 text-lime-400 text-xs font-medium">
                                {stats.commission_rate || 20}% {t('commission')}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 font-mono text-xl font-bold text-center">
                                {referralCode || '--------'}
                            </div>
                            <button
                                onClick={handleCopyCode}
                                disabled={!referralCode}
                                className={cn(
                                    "p-3 rounded-xl border transition-colors",
                                    copiedCode
                                        ? "bg-lime-400/20 border-lime-400 text-lime-400"
                                        : "border-white/10 hover:bg-white/10"
                                )}
                            >
                                {copiedCode ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Referral Link */}
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                        <h3 className="font-semibold">{t('yourLink')}</h3>
                        <div className="flex items-center gap-3">
                            <div className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm truncate">
                                {referralLink || 'Loading...'}
                            </div>
                            <button
                                onClick={handleCopyLink}
                                disabled={!referralLink}
                                className={cn(
                                    "p-3 rounded-xl border transition-colors",
                                    copiedLink
                                        ? "bg-lime-400/20 border-lime-400 text-lime-400"
                                        : "border-white/10 hover:bg-white/10"
                                )}
                            >
                                {copiedLink ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                            </button>
                            <button
                                onClick={handleShare}
                                disabled={!referralLink}
                                className="p-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black hover:opacity-90 transition-opacity"
                            >
                                <Share2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* How It Works */}
                <div className="p-6 rounded-2xl bg-gradient-to-r from-lime-400/5 to-cyan-400/5 border border-lime-400/10">
                    <h3 className="font-bold mb-4">{t('howItWorks')}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-lime-400/20 flex items-center justify-center flex-shrink-0 text-lime-400 font-bold">
                                1
                            </div>
                            <div>
                                <p className="font-semibold mb-1">{t('step1Title')}</p>
                                <p className="text-sm text-muted">{t('step1Desc')}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-lime-400/20 flex items-center justify-center flex-shrink-0 text-lime-400 font-bold">
                                2
                            </div>
                            <div>
                                <p className="font-semibold mb-1">{t('step2Title')}</p>
                                <p className="text-sm text-muted">{t('step2Desc')}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-lime-400/20 flex items-center justify-center flex-shrink-0 text-lime-400 font-bold">
                                3
                            </div>
                            <div>
                                <p className="font-semibold mb-1">{t('step3Title')}</p>
                                <p className="text-sm text-muted">{t('step3Desc')}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Referrals List */}
                <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
                    <div className="px-6 py-4 border-b border-white/10">
                        <h3 className="font-bold">{t('yourReferrals')}</h3>
                    </div>
                    {referralsList.length === 0 ? (
                        <div className="text-center py-12 text-muted">
                            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>{t('noReferrals')}</p>
                            <p className="text-sm mt-2">Share your referral link to start earning!</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {referralsList.map((referral: ReferralItem) => (
                                <div key={referral.id} className="px-6 py-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-lime-400/20 to-cyan-400/20 flex items-center justify-center font-bold text-lime-400">
                                            {referral.name_initial}
                                        </div>
                                        <div>
                                            <p className="font-medium">{referral.email_masked}</p>
                                            <p className="text-sm text-muted">
                                                Joined {new Date(referral.joined_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={cn(
                                            "px-2 py-1 rounded-full text-xs font-medium",
                                            referral.status === 'active' ? "bg-green-400/10 text-green-400" :
                                                referral.status === 'pending' ? "bg-yellow-400/10 text-yellow-400" :
                                                    "bg-gray-400/10 text-gray-400"
                                        )}>
                                            {referral.status}
                                        </span>
                                        <p className="text-sm text-lime-400 mt-1">
                                            ${referral.total_earnings.toFixed(2)} earned
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
