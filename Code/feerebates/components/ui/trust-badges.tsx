import { Shield, Lock, TrendingUp, Zap } from 'lucide-react';

const TRUST_ITEMS = [
    { icon: Shield, label: '100% Transparent', color: 'text-cyan-400' },
    { icon: Lock, label: 'Secure & Private', color: 'text-lime-400' },
    { icon: TrendingUp, label: 'Real-time Tracking', color: 'text-purple-400' },
    { icon: Zap, label: 'Instant Payouts', color: 'text-yellow-400' },
];

export function TrustBadges() {
    return (
        <div className="flex flex-wrap items-center justify-center gap-6 mt-8">
            {TRUST_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                    <div
                        key={item.label}
                        className="flex items-center gap-2 text-sm text-muted"
                    >
                        <div className={`p-2 rounded-lg bg-white/5 ${item.color}`}>
                            <Icon className="w-4 h-4" />
                        </div>
                        <span>{item.label}</span>
                    </div>
                );
            })}
        </div>
    );
}
