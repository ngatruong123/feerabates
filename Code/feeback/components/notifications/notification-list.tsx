'use client';

import { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '@/lib/api';
import type { Notification } from '@/types/notification';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

// Notification icon based on type
function getNotificationIcon(type: string) {
    switch (type) {
        case 'withdrawal_approved':
            return { icon: '✅', bg: 'bg-emerald-400/20' };
        case 'withdrawal_rejected':
            return { icon: '❌', bg: 'bg-red-400/20' };
        case 'withdrawal_transferred':
            return { icon: '💸', bg: 'bg-lime-400/20' };
        case 'rebate_received':
            return { icon: '🎉', bg: 'bg-amber-400/20' };
        case 'referral_signup':
            return { icon: '🎊', bg: 'bg-cyan-400/20' };
        default:
            return { icon: '📢', bg: 'bg-white/10' };
    }
}

// Format date
function formatDate(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isToday) {
        return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    if (isYesterday) {
        return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function NotificationList() {
    const t = useTranslations('notifications');
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    useEffect(() => {
        fetchNotifications();
    }, []);

    async function fetchNotifications() {
        setIsLoading(true);
        try {
            const response = await getNotifications({ limit: 50 });
            if (response.success !== false) {
                setNotifications(response.notifications || []);
                setUnreadCount(response.unread_count || 0);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleMarkRead(notificationId: string) {
        try {
            await markNotificationRead(notificationId);
            setNotifications(prev =>
                prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    }

    async function handleMarkAllRead() {
        try {
            await markAllNotificationsRead();
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error);
        }
    }

    const filteredNotifications = filter === 'unread'
        ? notifications.filter(n => !n.is_read)
        : notifications;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="sm" className="gap-2">
                            <ArrowLeft className="w-4 h-4" />
                            {t?.('back') || 'Back'}
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">{t?.('title') || 'Notifications'}</h1>
                        <p className="text-sm text-muted">
                            {unreadCount > 0
                                ? `${unreadCount} ${t?.('unread') || 'unread'}`
                                : t?.('allRead') || 'All caught up!'}
                        </p>
                    </div>
                </div>

                {unreadCount > 0 && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMarkAllRead}
                        className="gap-2"
                    >
                        <CheckCheck className="w-4 h-4" />
                        {t?.('markAllRead') || 'Mark all read'}
                    </Button>
                )}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 border-b border-white/10 pb-2">
                <button
                    onClick={() => setFilter('all')}
                    className={cn(
                        'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                        filter === 'all'
                            ? 'bg-lime-400/20 text-lime-400'
                            : 'text-muted hover:text-foreground hover:bg-white/5'
                    )}
                >
                    {t?.('filterAll') || 'All'} ({notifications.length})
                </button>
                <button
                    onClick={() => setFilter('unread')}
                    className={cn(
                        'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                        filter === 'unread'
                            ? 'bg-lime-400/20 text-lime-400'
                            : 'text-muted hover:text-foreground hover:bg-white/5'
                    )}
                >
                    {t?.('filterUnread') || 'Unread'} ({unreadCount})
                </button>
            </div>

            {/* Notification List */}
            {isLoading ? (
                <div className="py-16 text-center">
                    <div className="animate-spin w-8 h-8 border-2 border-lime-400 border-t-transparent rounded-full mx-auto" />
                    <p className="text-muted mt-4">{t?.('loading') || 'Loading...'}</p>
                </div>
            ) : filteredNotifications.length === 0 ? (
                <div className="py-16 text-center">
                    <Bell className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p className="text-muted text-lg">{t?.('empty') || 'No notifications'}</p>
                    <p className="text-muted/60 text-sm mt-1">
                        {filter === 'unread'
                            ? t?.('noUnread') || 'You have read all notifications'
                            : t?.('noNotifications') || 'You have no notifications yet'}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredNotifications.map((notification, index) => {
                        const { icon, bg } = getNotificationIcon(notification.type);
                        return (
                            <motion.div
                                key={notification.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className={cn(
                                    'p-4 rounded-xl border transition-all cursor-pointer hover:border-lime-400/30',
                                    notification.is_read
                                        ? 'bg-white/5 border-white/10'
                                        : 'bg-lime-400/5 border-lime-400/20'
                                )}
                                onClick={() => !notification.is_read && handleMarkRead(notification.id)}
                            >
                                <div className="flex gap-4">
                                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', bg)}>
                                        <span className="text-2xl">{icon}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className={cn(
                                                    'font-semibold',
                                                    !notification.is_read && 'text-lime-400'
                                                )}>
                                                    {notification.title}
                                                </h3>
                                                <p className="text-sm text-muted mt-1">
                                                    {notification.message}
                                                </p>
                                            </div>
                                            {!notification.is_read && (
                                                <span className="w-3 h-3 rounded-full bg-lime-400 flex-shrink-0 animate-pulse" />
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 mt-3">
                                            <span className="text-xs text-muted/60">
                                                {formatDate(notification.created_at)}
                                            </span>
                                            {!notification.is_read && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleMarkRead(notification.id);
                                                    }}
                                                    className="text-xs text-lime-400 hover:text-lime-300 flex items-center gap-1"
                                                >
                                                    <Check className="w-3 h-3" />
                                                    {t?.('markRead') || 'Mark as read'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
