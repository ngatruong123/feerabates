'use client';

import { useState, useCallback } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';
import { Copy, Check, Gift, Users, TrendingUp, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock referral data
const MOCK_REFERRAL_DATA = {
    code: 'FEEBACK2026',
    link: 'https://feeback.io/ref/FEEBACK2026',
    totalReferrals: 12,
    activeReferrals: 8,
    totalEarnings: 245.50,
    pendingEarnings: 35.00,
    commissionRate: 20,
};

const MOCK_REFERRAL_LIST = [
    { id: 1, email: 'john***@email.com', joinedAt: '2026-01-15', status: 'active', earnings: 45.00 },
    { id: 2, email: 'sara***@email.com', joinedAt: '2026-01-12', status: 'active', earnings: 32.50 },
    { id: 3, email: 'mike***@email.com', joinedAt: '2026-01-10', status: 'inactive', earnings: 18.00 },
    { id: 4, email: 'anna***@email.com', joinedAt: '2026-01-08', status: 'active', earnings: 67.00 },
];

export default function ReferralsPage() {
    const t = useTranslations('dashboard.referrals');
    const [copiedCode, setCopiedCode] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);

    const handleCopyCode = useCallback(async () => {
        await navigator.clipboard.writeText(MOCK_REFERRAL_DATA.code);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    }, []);

    const handleCopyLink = useCallback(async () => {
        await navigator.clipboard.writeText(MOCK_REFERRAL_DATA.link);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
    }, []);

    const handleShare = useCallback(async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Join FeeBack',
                    text: 'Get cashback on your crypto trading fees!',
                    url: MOCK_REFERRAL_DATA.link,
                });
            } catch {
                // User cancelled or share failed
            }
        } else {
            handleCopyLink();
        }
    }, [handleCopyLink]);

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
                                <p className="text-2xl font-bold text-lime-400">${MOCK_REFERRAL_DATA.totalEarnings.toFixed(2)}</p>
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
                                <p className="text-2xl font-bold">${MOCK_REFERRAL_DATA.pendingEarnings.toFixed(2)}</p>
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
                                <p className="text-2xl font-bold">{MOCK_REFERRAL_DATA.totalReferrals}</p>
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
                                <p className="text-2xl font-bold">{MOCK_REFERRAL_DATA.activeReferrals}</p>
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
                                {MOCK_REFERRAL_DATA.commissionRate}% {t('commission')}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 font-mono text-xl font-bold text-center">
                                {MOCK_REFERRAL_DATA.code}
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
                                {MOCK_REFERRAL_DATA.link}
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

                {/* Referral List */}
                <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
                    <div className="px-6 py-4 border-b border-white/10">
                        <h3 className="font-bold">{t('yourReferrals')}</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-4 px-6 text-sm font-medium text-muted">{t('table.user')}</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-muted">{t('table.joined')}</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-muted">{t('table.status')}</th>
                                    <th className="text-right py-4 px-6 text-sm font-medium text-muted">{t('table.earnings')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {MOCK_REFERRAL_LIST.map((ref) => (
                                    <tr key={ref.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="py-4 px-6 font-medium">{ref.email}</td>
                                        <td className="py-4 px-6 text-sm text-muted">{ref.joinedAt}</td>
                                        <td className="py-4 px-6">
                                            <span className={cn(
                                                "px-2.5 py-1 rounded-full text-xs font-medium",
                                                ref.status === 'active'
                                                    ? "bg-green-400/10 text-green-400"
                                                    : "bg-white/10 text-muted"
                                            )}>
                                                {t(`status.${ref.status}`)}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right font-semibold text-lime-400">
                                            +${ref.earnings.toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {MOCK_REFERRAL_LIST.length === 0 && (
                        <div className="text-center py-12 text-muted">
                            {t('noReferrals')}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
