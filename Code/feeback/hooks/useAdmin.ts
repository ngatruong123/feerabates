'use client';

import { useState, useEffect } from 'react';
import * as api from '@/lib/api';

// Fallback admin emails for backwards compatibility
const ADMIN_EMAILS = ['admin@feerebates.io', 'ngatruong@gmail.com'];

export function useAdmin() {
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function checkAdminStatus() {
            try {
                const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
                if (!token) {
                    setIsAdmin(false);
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
                } else {
                    setIsAdmin(false);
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
