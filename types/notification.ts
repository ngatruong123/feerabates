// Notification Types for Trading Heist

export type NotificationType =
    | 'withdrawal_approved'
    | 'withdrawal_rejected'
    | 'withdrawal_transferred'
    | 'rebate_received'
    | 'referral_signup';

export interface Notification {
    id: string;
    user_id: string;
    type: NotificationType;
    title: string;
    message: string;
    data?: {
        withdrawal_id?: string;
        amount?: number;
        referral_name?: string;
        exchange_name?: string;
        tx_hash?: string;
        [key: string]: unknown;
    };
    is_read: boolean;
    created_at: string;
}

export interface NotificationsResponse {
    success: boolean;
    notifications: Notification[];
    unread_count: number;
    pagination: {
        total: number;
        limit: number;
        offset: number;
        has_more: boolean;
    };
}

export interface MarkReadResponse {
    success: boolean;
    message: string;
}
