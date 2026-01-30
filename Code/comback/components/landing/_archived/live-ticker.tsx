'use client';

import { useEffect, useState } from 'react';

interface LiveTickerProps {
    className?: string;
}

const mockTransactions = [
    { user: 'User_****289', amount: '$127.50', exchange: 'Binance' },
    { user: 'Trader_****456', amount: '$89.20', exchange: 'OKX' },
    { user: 'Crypto_****012', amount: '$245.80', exchange: 'Bybit' },
    { user: 'Whale_****789', amount: '$1,025.00', exchange: 'BingX' },
    { user: 'Holder_****321', amount: '$67.40', exchange: 'MEXC' },
    { user: 'DayT_****654', amount: '$198.90', exchange: 'Bitget' },
    { user: 'Swing_****987', amount: '$312.60', exchange: 'KuCoin' },
];

export function LiveTicker({ className = '' }: LiveTickerProps) {
    const [displayTransactions, setDisplayTransactions] = useState(mockTransactions);

    useEffect(() => {
        const interval = setInterval(() => {
            setDisplayTransactions((prev) => {
                const newArr = [...prev];
                const first = newArr.shift()!;
                newArr.push(first);
                return newArr;
            });
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className={`bg-lime-400/5 border-y border-lime-400/20 py-4 overflow-hidden ${className}`}>
            <div className="container mx-auto px-4">
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-lime-400 rounded-full animate-pulse" />
                    <span className="text-xs font-bold text-lime-400 uppercase tracking-wide">Live Rebates</span>
                </div>
                <div className="flex gap-8 overflow-x-auto scrollbar-hide">
                    {displayTransactions.map((tx, i) => (
                        <div
                            key={i}
                            className="flex items-center gap-3 text-sm whitespace-nowrap opacity-70 hover:opacity-100 transition-opacity"
                        >
                            <span className="text-muted">{tx.user}</span>
                            <span className="text-lime-400 font-bold">{tx.amount}</span>
                            <span className="text-muted/60">from {tx.exchange}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
