export interface ExchangeData {
    slug: string;
    name: string;
    color: string; // Brand color for icon background
    rebateRate: number; // Daily rebate: 0.40 = 40%
    fee: number; // Trading fee: 0.001 = 0.1%

    // Extended fields for Exchanges Hub
    category: 'cex' | 'dex' | 'forex';
    weeklyBonus: number; // Weekly bonus %: 0.05 = 5%
    description: string;
    features: string[];
    referralCode: string;
    registerUrl: string; // Exchange affiliate registration URL
}

export const EXCHANGES: Record<string, ExchangeData> = {
    binance: {
        slug: 'binance',
        name: 'Binance',
        color: '#F0B90B',
        rebateRate: 0.40,
        weeklyBonus: 0.05,
        fee: 0.001,
        category: 'cex',
        description: 'World\'s largest crypto exchange by trading volume',
        features: ['Spot Trading', 'Futures', 'Margin', 'P2P'],
        referralCode: 'FEEDBACK40',
        registerUrl: 'https://www.binance.com/register?ref=FEEDBACK40'
    },
    okx: {
        slug: 'okx',
        name: 'OKX',
        color: '#FFFFFF',
        rebateRate: 0.45,
        weeklyBonus: 0.05,
        fee: 0.001,
        category: 'cex',
        description: 'Leading global crypto exchange with advanced trading tools',
        features: ['Spot', 'Derivatives', 'Copy Trading', 'Earn'],
        referralCode: 'FEEDBACK45',
        registerUrl: 'https://www.okx.com/join/FEEDBACK45'
    },
    bybit: {
        slug: 'bybit',
        name: 'Bybit',
        color: '#F7A600',
        rebateRate: 0.42,
        weeklyBonus: 0.03,
        fee: 0.001,
        category: 'cex',
        description: 'Fast-growing derivatives exchange',
        features: ['Futures', 'Options', 'Spot', 'Copy Trading'],
        referralCode: 'FEEDBACK42',
        registerUrl: 'https://www.bybit.com/register?affiliate_id=FEEDBACK42'
    },
    bingx: {
        slug: 'bingx',
        name: 'BingX',
        color: '#1E88E5',
        rebateRate: 0.50,
        weeklyBonus: 0.00,
        fee: 0.001,
        category: 'cex',
        description: 'Social trading platform with copy trading',
        features: ['Copy Trading', 'Futures', 'Spot', 'Grid Bot'],
        referralCode: 'FEEDBACK50',
        registerUrl: 'https://bingx.com/invite/FEEDBACK50'
    },
    mexc: {
        slug: 'mexc',
        name: 'MEXC',
        color: '#00D4AA',
        rebateRate: 0.45,
        weeklyBonus: 0.00,
        fee: 0.002,
        category: 'cex',
        description: 'Exchange with extensive altcoin selection',
        features: ['Spot', 'Futures', 'Launchpad', 'Staking'],
        referralCode: 'FEEDBACK45',
        registerUrl: 'https://www.mexc.com/register?inviteCode=FEEDBACK45'
    },
    bitget: {
        slug: 'bitget',
        name: 'Bitget',
        color: '#00F0FF',
        rebateRate: 0.48,
        weeklyBonus: 0.02,
        fee: 0.001,
        category: 'cex',
        description: 'Leading copy trading exchange',
        features: ['Copy Trading', 'Futures', 'Spot', 'P2P'],
        referralCode: 'FEEDBACK48',
        registerUrl: 'https://www.bitget.com/register?referralCode=FEEDBACK48'
    },
    kucoin: {
        slug: 'kucoin',
        name: 'KuCoin',
        color: '#23AF91',
        rebateRate: 0.40,
        weeklyBonus: 0.00,
        fee: 0.001,
        category: 'cex',
        description: 'People\'s Exchange with diverse crypto offerings',
        features: ['Spot', 'Futures', 'Staking', 'Trading Bot'],
        referralCode: 'FEEDBACK40',
        registerUrl: 'https://www.kucoin.com/r/FEEDBACK40'
    }
};

export const EXCHANGE_LIST = Object.values(EXCHANGES);

// Helper to get total rebate %
export function getTotalRebate(exchange: ExchangeData): number {
    return exchange.rebateRate + exchange.weeklyBonus;
}

// Filter by category
export function getExchangesByCategory(category: 'cex' | 'dex' | 'forex' | 'all') {
    if (category === 'all') return EXCHANGE_LIST;
    return EXCHANGE_LIST.filter(ex => ex.category === category);
}
