'use client';

import { useState, useCallback } from 'react';
import { Exchange, ConnectionStep } from '@/lib/mock-data';
import { X, ExternalLink, Copy, Check, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ExchangeLogo } from '@/components/ui/exchange-logo';
import { useTranslations } from 'next-intl';

import * as api from '@/lib/api';

interface ConnectionWizardProps {
    exchange: Exchange;
    onClose: () => void;
    onComplete: (uid: string) => void;
}

export function ConnectionWizard({ exchange, onClose, onComplete }: ConnectionWizardProps) {
    const t = useTranslations('dashboard.connection');
    const [currentStep, setCurrentStep] = useState<ConnectionStep>('register');
    const [uid, setUid] = useState('');
    const [copied, setCopied] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [_verificationStatus, setVerificationStatus] = useState<'pending' | 'verified' | 'invalid_format' | null>(null);

    // Referral link for the exchange
    const referralLink = `https://${exchange.id}.com/register?ref=TRADINGHEIST`;

    const handleCopyLink = useCallback(async () => {
        await navigator.clipboard.writeText(referralLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [referralLink]);

    const handleSubmit = useCallback(async () => {
        if (!uid.trim()) return;

        setIsSubmitting(true);
        setError(null);

        try {
            // Step 1: Connect to exchange
            const connectResult = await api.connectExchange({
                exchange_id: exchange.id,
                uid: uid.trim()
            });

            if (connectResult.error) {
                throw new Error(connectResult.error);
            }

            // Step 2: Verify UID format
            const verifyResult = await api.verifyExchangeUid({
                connection_id: connectResult.connection?.id,
                uid: uid.trim()
            });

            if (verifyResult.verification) {
                setVerificationStatus(verifyResult.verification.status);
            }

            setCurrentStep('complete');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to connect exchange');
        } finally {
            setIsSubmitting(false);
        }
    }, [uid, exchange.id]);

    const handleComplete = useCallback(() => {
        onComplete(uid);
    }, [onComplete, uid]);

    const steps = [
        { id: 'register', label: t('step1') },
        { id: 'enter_uid', label: t('step2') },
        { id: 'complete', label: t('step3') },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${exchange.color}20` }}
                        >
                            <ExchangeLogo slug={exchange.id} className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold">{t('title', { exchange: exchange.name })}</h2>
                            <p className="text-sm text-muted">{t('subtitle')}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center justify-between px-6 py-4 bg-white/5">
                    {steps.map((step, index) => (
                        <div key={step.id} className="flex items-center">
                            <div className="flex items-center gap-2">
                                <div
                                    className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold",
                                        currentStep === step.id
                                            ? "bg-lime-400 text-black"
                                            : steps.findIndex(s => s.id === currentStep) > index
                                                ? "bg-lime-400/20 text-lime-400"
                                                : "bg-white/10 text-muted"
                                    )}
                                >
                                    {steps.findIndex(s => s.id === currentStep) > index ? (
                                        <Check className="w-4 h-4" />
                                    ) : (
                                        index + 1
                                    )}
                                </div>
                                <span className={cn(
                                    "text-sm hidden sm:block",
                                    currentStep === step.id ? "text-white" : "text-muted"
                                )}>
                                    {step.label}
                                </span>
                            </div>
                            {index < steps.length - 1 && (
                                <ArrowRight className="w-4 h-4 text-muted mx-4" />
                            )}
                        </div>
                    ))}
                </div>

                {/* Step Content */}
                <div className="p-6">
                    {currentStep === 'register' && (
                        <div className="space-y-6">
                            <div className="p-4 rounded-xl bg-lime-400/10 border border-lime-400/20">
                                <p className="text-sm text-lime-400 mb-3">
                                    💡 {t('registerTip')}
                                </p>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-lime-400">
                                        {exchange.rebateRate}% {t('rebateRate')}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-muted mb-2">{t('referralLink')}</label>
                                <div className="flex gap-2">
                                    <div className="flex-1 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-sm truncate">
                                        {referralLink}
                                    </div>
                                    <button
                                        onClick={handleCopyLink}
                                        className={cn(
                                            "px-4 py-3 rounded-lg border transition-colors flex items-center gap-2",
                                            copied
                                                ? "bg-lime-400/20 border-lime-400 text-lime-400"
                                                : "border-white/10 hover:bg-white/10"
                                        )}
                                    >
                                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <a
                                href={referralLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                            >
                                {t('openExchange', { exchange: exchange.name })}
                                <ExternalLink className="w-4 h-4" />
                            </a>

                            <button
                                onClick={() => setCurrentStep('enter_uid')}
                                className="w-full py-3 rounded-xl border border-white/20 hover:bg-white/5 transition-colors font-semibold flex items-center justify-center gap-2"
                            >
                                {t('alreadyRegistered')}
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {currentStep === 'enter_uid' && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm text-muted mb-2">
                                    {t('enterUid', { exchange: exchange.name })}
                                </label>
                                <input
                                    type="text"
                                    value={uid}
                                    onChange={(e) => {
                                        setUid(e.target.value);
                                        setError(null);
                                    }}
                                    placeholder="e.g., 123456789"
                                    className={cn(
                                        "w-full px-4 py-3 rounded-lg bg-white/5 border focus:ring-1 outline-none transition-all",
                                        error ? "border-red-400/50 focus:border-red-400/50 focus:ring-red-400/50" : "border-white/10 focus:border-lime-400/50 focus:ring-lime-400/50"
                                    )}
                                />
                            </div>

                            {error && (
                                <div className="p-3 rounded-lg bg-red-400/10 border border-red-400/20">
                                    <p className="text-sm text-red-400">{error}</p>
                                </div>
                            )}

                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                <p className="text-sm text-muted">
                                    📍 {t('uidHint', { exchange: exchange.name })}
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setCurrentStep('register')}
                                    className="flex-1 py-3 rounded-xl border border-white/20 hover:bg-white/5 transition-colors font-semibold flex items-center justify-center gap-2"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    {t('back')}
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={!uid.trim() || isSubmitting}
                                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? (
                                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            {t('verify')}
                                            <ArrowRight className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}

                    {currentStep === 'complete' && (
                        <div className="text-center space-y-6">
                            <div className="w-20 h-20 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto">
                                <CheckCircle className="w-10 h-10 text-lime-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">{t('success')}</h3>
                                <p className="text-muted">
                                    {t('successDesc', { exchange: exchange.name })}
                                </p>
                            </div>
                            <div className="p-4 rounded-xl bg-lime-400/10 border border-lime-400/20">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted">{t('yourUid')}</span>
                                    <span className="font-mono font-semibold">{uid}</span>
                                </div>
                            </div>
                            <button
                                onClick={handleComplete}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-semibold hover:opacity-90 transition-opacity"
                            >
                                {t('done')}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
