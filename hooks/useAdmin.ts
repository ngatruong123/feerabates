'use client';

import { useState, useEffect } from 'react';
import * as api from '@/lib/api';

// Fallback admin emails for backwards compatibility
const ADMIN_EMAILS = ['admin@feerebates.io', 'ngatruong@gmail.com'];

// Cache key and TTL (5 minutes)
const ADMIN_CACHE_KEY = 'admin_status_cache';
const CACHE_TTL_MS = 5 * 60 * 1000;

interface AdminCache {
    isAdmin: boolean;
    timestamp: number;
}

function getCachedAdminStatus(): boolean | null {
    try {
        const cached = localStorage.getItem(ADMIN_CACHE_KEY);
        if (cached) {
            const { isAdmin, timestamp }: AdminCache = JSON.parse(cached);
            if (Date.now() - timestamp < CACHE_TTL_MS) {
                return isAdmin;
            }
        }
    } catch {
        // Ignore localStorage errors
    }
    return null;
}

function setCachedAdminStatus(isAdmin: boolean): void {
    try {
        const cache: AdminCache = { isAdmin, timestamp: Date.now() };
        localStorage.setItem(ADMIN_CACHE_KEY, JSON.stringify(cache));
    } catch {
        // Ignore localStorage errors
    }
}

export function useAdmin() {
    // Initialize from cache to prevent flickering
    const [isAdmin, setIsAdmin] = useState(() => getCachedAdminStatus() ?? false);
    const [loading, setLoading] = useState(() => getCachedAdminStatus() === null);

    useEffect(() => {
        async function checkAdminStatus() {
            try {
                const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
                if (!token) {
                    setIsAdmin(false);
                    setCachedAdminStatus(false);
                    setLoading(false);
                    return;
                }

                // Get profile from API to check is_admin
                const res = await api.getProfile();
                if (res.profile) {
                    // Check is_admin from profile OR fallback to email list
                    const adminStatus = res.profile.is_admin === true ||
                        ADMIN_EMAILS.includes(res.profile.email);
                    setIsAdmin(adminStatus);
                    setCachedAdminStatus(adminStatus);
                } else {
                    setIsAdmin(false);
                    setCachedAdminStatus(false);
                }
            } catch (error) {
                console.error('Error checking admin status:', error);
                setIsAdmin(false);
            } finally {
                setLoading(false);
            }
        }

        checkAdminStatus();
    }, []);

    return { isAdmin, loading };
}
