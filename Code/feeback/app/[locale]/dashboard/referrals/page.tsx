'use client';

import { useState, useCallback, useMemo } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';
import { Copy, Check, Gift, Users, TrendingUp, Share2, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useProfile } from '@/hooks/useApi';
import { useAuth } from '@/hooks/useAuth';

export default function ReferralsPage() {
    const t = useTranslations('dashboard.referrals');
    const [copiedCode, setCopiedCode] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);

    // Get real user data
    const { user } = useAuth();
    const { data: profile, loading: profileLoading } = useProfile();

    // Generate referral code from user ID (first 8 chars uppercase)
    const referralCode = useMemo(() => {
        const userId = user?.id || '';
        return userId.slice(0, 8).toUpperCase() || 'FEEBACK00';
    }, [user?.id]);

    // Generate referral link
    const referralLink = useMemo(() => {
        return `https://feeback.io/ref/${referralCode}`;
    }, [referralCode]);

    // Referral stats - these would come from a dedicated API in the future
    const referralStats = {
        totalReferrals: 0,
        activeReferrals: 0,
        totalEarnings: 0,
        pendingEarnings: 0,
        commissionRate: 20, // 20% of referred users' rebates
    };

    const handleCopyCode = useCallback(async () => {
        await navigator.clipboard.writeText(referralCode);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    }, [referralCode]);

    const handleCopyLink = useCallback(async () => {
        await navigator.clipboard.writeText(referralLink);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
    }, [referralLink]);

    const handleShare = useCallback(async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Join FeeBack',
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
    if (profileLoading) {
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
                                <p className="text-2xl font-bold text-lime-400">${referralStats.totalEarnings.toFixed(2)}</p>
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
                                <p className="text-2xl font-bold">${referralStats.pendingEarnings.toFixed(2)}</p>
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
                                <p className="text-2xl font-bold">{referralStats.totalReferrals}</p>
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
                                <p className="text-2xl font-bold">{referralStats.activeReferrals}</p>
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
                                {referralStats.commissionRate}% {t('commission')}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 font-mono text-xl font-bold text-center">
                                {referralCode}
                            </div>
                            <button
                                onClick={handleCopyCode}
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
                                {referralLink}
                            </div>
                            <button
                                onClick={handleCopyLink}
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
                                className="p-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black hover:opacity-90 transition-opacity"
                            >
                                <Share2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Coming Soon Notice */}
                <div className="p-4 rounded-xl bg-cyan-400/5 border border-cyan-400/20 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold text-cyan-400 mb-1">Referral Tracking Coming Soon</p>
                        <p className="text-sm text-muted">
                            Full referral tracking with earnings and referral list will be available in a future update.
                            For now, you can share your referral code/link with friends.
                        </p>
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

                {/* Empty Referral List */}
                <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
                    <div className="px-6 py-4 border-b border-white/10">
                        <h3 className="font-bold">{t('yourReferrals')}</h3>
                    </div>
                    <div className="text-center py-12 text-muted">
                        <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>{t('noReferrals')}</p>
                        <p className="text-sm mt-2">Share your referral link to start earning!</p>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
