// Mock exchange data for development
export interface Exchange {
    id: string;
    name: string;
    logo: string;
    rebateRate: number; // percentage
    minWithdraw: number;
    status: 'active' | 'maintenance' | 'coming_soon';
    features: string[];
    tradingVolume24h: number;
    color: string;
}

export const MOCK_EXCHANGES: Exchange[] = [
    {
        id: 'binance',
        name: 'Binance',
        logo: '/exchanges/binance.svg',
        rebateRate: 30,
        minWithdraw: 10,
        status: 'active',
        features: ['Spot', 'Futures', 'Margin'],
        tradingVolume24h: 15_000_000_000,
        color: '#F3BA2F',
    },
    {
        id: 'bybit',
        name: 'Bybit',
        logo: '/exchanges/bybit.svg',
        rebateRate: 35,
        minWithdraw: 5,
        status: 'active',
        features: ['Spot', 'Futures', 'Copy Trading'],
        tradingVolume24h: 5_000_000_000,
        color: '#FFB800',
    },
    {
        id: 'okx',
        name: 'OKX',
        logo: '/exchanges/okx.svg',
        rebateRate: 25,
        minWithdraw: 10,
        status: 'active',
        features: ['Spot', 'Futures', 'Options'],
        tradingVolume24h: 3_500_000_000,
        color: '#FFFFFF',
    },
    {
        id: 'bitget',
        name: 'Bitget',
        logo: '/exchanges/bitget.svg',
        rebateRate: 40,
        minWithdraw: 5,
        status: 'active',
        features: ['Spot', 'Futures', 'Copy Trading'],
        tradingVolume24h: 2_000_000_000,
        color: '#00D8B4',
    },
    {
        id: 'mexc',
        name: 'MEXC',
        logo: '/exchanges/mexc.svg',
        rebateRate: 35,
        minWithdraw: 5,
        status: 'active',
        features: ['Spot', 'Futures'],
        tradingVolume24h: 1_500_000_000,
        color: '#00B897',
    },
    {
        id: 'kucoin',
        name: 'KuCoin',
        logo: '/exchanges/kucoin.svg',
        rebateRate: 25,
        minWithdraw: 10,
        status: 'active',
        features: ['Spot', 'Futures', 'Lending'],
        tradingVolume24h: 1_200_000_000,
        color: '#26D695',
    },
    {
        id: 'gate',
        name: 'Gate.io',
        logo: '/exchanges/gate.svg',
        rebateRate: 30,
        minWithdraw: 10,
        status: 'active',
        features: ['Spot', 'Futures', 'Earn'],
        tradingVolume24h: 1_000_000_000,
        color: '#17E6A1',
    },
    {
        id: 'htx',
        name: 'HTX',
        logo: '/exchanges/htx.svg',
        rebateRate: 25,
        minWithdraw: 10,
        status: 'active',
        features: ['Spot', 'Futures'],
        tradingVolume24h: 800_000_000,
        color: '#2DA8E1',
    },
];

export interface ConnectedAccount {
    id: string;
    exchangeId: string;
    uid: string;
    connectedAt: string;
    status: 'active' | 'pending' | 'disconnected';
    totalRebate: number;
    lastSync: string;
}

export const MOCK_CONNECTED_ACCOUNTS: ConnectedAccount[] = [
    // Empty by default - user hasn't connected any exchanges yet
];

// Connection steps
export type ConnectionStep = 'select' | 'register' | 'enter_uid' | 'complete';

export interface ConnectionProgress {
    exchangeId: string;
    currentStep: ConnectionStep;
    uid?: string;
}
