'use client';

import { useState, useCallback, useMemo } from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { useTranslations } from 'next-intl';
import { Wallet, AlertCircle, Check, Copy, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

// Network options for withdrawal
const NETWORKS = [
    { id: 'trc20', name: 'TRC-20', fee: 1.00, minAmount: 10 },
    { id: 'erc20', name: 'ERC-20', fee: 5.00, minAmount: 20 },
    { id: 'bep20', name: 'BEP-20', fee: 0.50, minAmount: 5 },
    { id: 'polygon', name: 'Polygon', fee: 0.10, minAmount: 5 },
];

// Quick amount options
const QUICK_AMOUNTS = [25, 50, 100, 250, 500];

export default function WithdrawalPage() {
    const t = useTranslations('dashboard.withdrawal');
    const [amount, setAmount] = useState('');
    const [walletAddress, setWalletAddress] = useState('');
    const [selectedNetwork, setSelectedNetwork] = useState(NETWORKS[0]);
    const [isNetworkOpen, setIsNetworkOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [step, setStep] = useState<'form' | 'confirm' | 'success'>('form');

    // Mock user balance
    const availableBalance = 125.50;

    const handleQuickAmount = useCallback((value: number) => {
        if (value <= availableBalance) {
            setAmount(value.toString());
        }
    }, [availableBalance]);

    const receiveAmount = useMemo(() => {
        const numAmount = parseFloat(amount) || 0;
        return Math.max(0, numAmount - selectedNetwork.fee);
    }, [amount, selectedNetwork.fee]);

    const isValid = useMemo(() => {
        const numAmount = parseFloat(amount) || 0;
        return (
            numAmount >= selectedNetwork.minAmount &&
            numAmount <= availableBalance &&
            walletAddress.length >= 30
        );
    }, [amount, selectedNetwork.minAmount, availableBalance, walletAddress]);

    const handleSubmit = useCallback(async () => {
        if (!isValid) return;

        if (step === 'form') {
            setStep('confirm');
            return;
        }

        setIsSubmitting(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        setStep('success');
        setIsSubmitting(false);
    }, [isValid, step]);

    const handleReset = useCallback(() => {
        setAmount('');
        setWalletAddress('');
        setSelectedNetwork(NETWORKS[0]);
        setStep('form');
    }, []);

    return (
        <DashboardLayout>
            <div className="max-w-2xl mx-auto space-y-8">
                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
                    <p className="text-muted">{t('subtitle')}</p>
                </div>

                {/* Balance Card */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-lime-400/10 to-cyan-400/10 border border-lime-400/20">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-lime-400/20 flex items-center justify-center">
                                <Wallet className="w-7 h-7 text-lime-400" />
                            </div>
                            <div>
                                <p className="text-sm text-muted">{t('availableBalance')}</p>
                                <p className="text-3xl font-bold text-lime-400">${availableBalance.toFixed(2)}</p>
                            </div>
                        </div>
                        <span className="px-3 py-1.5 rounded-full bg-lime-400/10 text-lime-400 text-sm font-medium">USDT</span>
                    </div>
                </div>

                {step === 'form' && (
                    <>
                        {/* Amount Input */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                            <label className="block text-sm text-muted">{t('amount')}</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted">$</span>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full pl-10 pr-20 py-4 text-2xl font-bold rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted">USDT</span>
                            </div>

                            {/* Quick Amounts */}
                            <div className="flex flex-wrap gap-2">
                                {QUICK_AMOUNTS.map((value) => (
                                    <button
                                        key={value}
                                        onClick={() => handleQuickAmount(value)}
                                        disabled={value > availableBalance}
                                        className={cn(
                                            "px-4 py-2 rounded-lg border transition-colors",
                                            value <= availableBalance
                                                ? "border-white/10 hover:border-lime-400/30 hover:bg-lime-400/5"
                                                : "border-white/5 opacity-50 cursor-not-allowed"
                                        )}
                                    >
                                        ${value}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setAmount(availableBalance.toString())}
                                    className="px-4 py-2 rounded-lg border border-lime-400/30 text-lime-400 hover:bg-lime-400/5 transition-colors"
                                >
                                    MAX
                                </button>
                            </div>
                        </div>

                        {/* Network Selection */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                            <label className="block text-sm text-muted">{t('network')}</label>
                            <div className="relative">
                                <button
                                    onClick={() => setIsNetworkOpen(!isNetworkOpen)}
                                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="font-semibold">{selectedNetwork.name}</span>
                                        <span className="text-sm text-muted">Fee: ${selectedNetwork.fee.toFixed(2)}</span>
                                    </div>
                                    <ChevronDown className={cn("w-5 h-5 transition-transform", isNetworkOpen && "rotate-180")} />
                                </button>

                                {isNetworkOpen && (
                                    <div className="absolute top-full left-0 right-0 mt-2 p-2 rounded-xl bg-[#0a0a0a] border border-white/10 z-10">
                                        {NETWORKS.map((network) => (
                                            <button
                                                key={network.id}
                                                onClick={() => {
                                                    setSelectedNetwork(network);
                                                    setIsNetworkOpen(false);
                                                }}
                                                className={cn(
                                                    "w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors",
                                                    selectedNetwork.id === network.id
                                                        ? "bg-lime-400/10 text-lime-400"
                                                        : "hover:bg-white/5"
                                                )}
                                            >
                                                <span className="font-medium">{network.name}</span>
                                                <span className="text-sm text-muted">Fee: ${network.fee.toFixed(2)}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Wallet Address */}
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                            <label className="block text-sm text-muted">{t('walletAddress')}</label>
                            <input
                                type="text"
                                value={walletAddress}
                                onChange={(e) => setWalletAddress(e.target.value)}
                                placeholder={t('walletPlaceholder')}
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-lime-400/50 focus:ring-1 focus:ring-lime-400/50 outline-none transition-all font-mono text-sm"
                            />
                            <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-400/5 border border-yellow-400/20">
                                <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-yellow-400/80">{t('walletWarning')}</p>
                            </div>
                        </div>

                        {/* Summary */}
                        {parseFloat(amount) > 0 && (
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-muted">{t('withdrawAmount')}</span>
                                    <span className="font-semibold">${parseFloat(amount || '0').toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">{t('networkFee')}</span>
                                    <span className="text-muted">-${selectedNetwork.fee.toFixed(2)}</span>
                                </div>
                                <div className="pt-3 border-t border-white/10 flex justify-between">
                                    <span className="font-semibold">{t('youReceive')}</span>
                                    <span className="text-xl font-bold text-lime-400">${receiveAmount.toFixed(2)}</span>
                                </div>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            onClick={handleSubmit}
                            disabled={!isValid}
                            className="w-full py-4 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {t('submit')}
                        </button>
                    </>
                )}

                {step === 'confirm' && (
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
                        <h2 className="text-xl font-bold">{t('confirmTitle')}</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between p-4 rounded-lg bg-white/5">
                                <span className="text-muted">{t('amount')}</span>
                                <span className="font-bold">${parseFloat(amount).toFixed(2)} USDT</span>
                            </div>
                            <div className="flex justify-between p-4 rounded-lg bg-white/5">
                                <span className="text-muted">{t('network')}</span>
                                <span className="font-bold">{selectedNetwork.name}</span>
                            </div>
                            <div className="p-4 rounded-lg bg-white/5">
                                <span className="text-muted block mb-2">{t('walletAddress')}</span>
                                <span className="font-mono text-sm break-all">{walletAddress}</span>
                            </div>
                            <div className="flex justify-between p-4 rounded-lg bg-lime-400/5 border border-lime-400/20">
                                <span className="text-muted">{t('youReceive')}</span>
                                <span className="font-bold text-lime-400">${receiveAmount.toFixed(2)} USDT</span>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setStep('form')}
                                className="flex-1 py-3 rounded-xl border border-white/20 hover:bg-white/5 transition-colors font-semibold"
                            >
                                {t('back')}
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin mx-auto" />
                                ) : (
                                    t('confirm')
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {step === 'success' && (
                    <div className="p-8 rounded-2xl bg-white/5 border border-white/10 text-center space-y-6">
                        <div className="w-20 h-20 rounded-full bg-lime-400/20 flex items-center justify-center mx-auto">
                            <Check className="w-10 h-10 text-lime-400" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold mb-2">{t('successTitle')}</h2>
                            <p className="text-muted">{t('successDesc')}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-lime-400/5 border border-lime-400/20">
                            <p className="text-sm text-muted mb-1">{t('youReceive')}</p>
                            <p className="text-2xl font-bold text-lime-400">${receiveAmount.toFixed(2)} USDT</p>
                        </div>
                        <button
                            onClick={handleReset}
                            className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors font-semibold"
                        >
                            {t('newWithdrawal')}
                        </button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
