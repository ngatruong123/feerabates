'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';
import { Exchange } from '@/lib/mock-data';
import { Check, Clock, Zap } from 'lucide-react';
import { ExchangeLogo } from '@/components/ui/exchange-logo';

interface ExchangeCardProps {
    exchange: Exchange;
    isConnected?: boolean;
    onConnect?: (exchange: Exchange) => void;
}

export const ExchangeCard = memo(function ExchangeCard({
    exchange,
    isConnected = false,
    onConnect
}: ExchangeCardProps) {
    // Add null-safety for API data
    const status = exchange.status || 'active';
    const features = exchange.features || [];
    const color = exchange.color || '#22c55e';
    const minWithdraw = exchange.minWithdraw ?? 10;
    const rebateRate = exchange.rebateRate ?? 0;

    const isAvailable = status === 'active';
    const isComingSoon = status === 'coming_soon';

    return (
        <div
            className={cn(
                "relative p-6 rounded-2xl border transition-all duration-300",
                isConnected
                    ? "bg-lime-400/10 border-lime-400/30"
                    : isAvailable
                        ? "bg-white/5 border-white/10 hover:border-lime-400/30 hover:bg-white/10 cursor-pointer"
                        : "bg-white/5 border-white/10 opacity-60"
            )}
            onClick={() => isAvailable && !isConnected && onConnect?.(exchange)}
        >
            {/* Status Badge */}
            {isConnected && (
                <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-lime-400/20 text-lime-400 text-xs font-medium">
                    <Check className="w-3 h-3" />
                    Connected
                </div>
            )}
            {isComingSoon && (
                <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-400/20 text-cyan-400 text-xs font-medium">
                    <Clock className="w-3 h-3" />
                    Coming Soon
                </div>
            )}

            {/* Exchange Logo & Name */}
            <div className="flex items-center gap-4 mb-4">
                <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${color}15` }}
                >
                    <ExchangeLogo slug={exchange.id} className="w-8 h-8" />
                </div>
                <div>
                    <h3 className="text-lg font-bold">{exchange.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted">
                        {features.length > 0 ? (
                            features.slice(0, 2).map((feature) => (
                                <span key={feature} className="px-2 py-0.5 rounded bg-white/5">
                                    {feature}
                                </span>
                            ))
                        ) : (
                            <span className="px-2 py-0.5 rounded bg-white/5">Trading</span>
                        )}
                    </div>
                </div>
            </div>

            {/* Rebate Info */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div>
                    <p className="text-sm text-muted mb-1">Rebate Rate</p>
                    <div className="flex items-center gap-1">
                        <Zap className="w-4 h-4 text-lime-400" />
                        <span className="text-xl font-bold text-lime-400">
                            {rebateRate}%
                        </span>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm text-muted mb-1">Min. Withdraw</p>
                    <span className="text-lg font-semibold">${minWithdraw}</span>
                </div>
            </div>

            {/* Connect Button */}
            {!isConnected && isAvailable && (
                <button
                    className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-lime-400 to-cyan-400 text-black font-semibold hover:opacity-90 transition-opacity"
                    onClick={(e) => {
                        e.stopPropagation();
                        onConnect?.(exchange);
                    }}
                >
                    Connect Now
                </button>
            )}
        </div>
    );
});

