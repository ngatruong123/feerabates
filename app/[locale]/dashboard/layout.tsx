'use client';

import { ReactNode } from 'react';
import { ProfileProvider } from '@/contexts/ProfileContext';

interface DashboardRouteLayoutProps {
    children: ReactNode;
}

export default function DashboardRouteLayout({ children }: DashboardRouteLayoutProps) {
    return (
        <ProfileProvider>
            {/* Hide global navbar and footer for dashboard routes */}
            <style jsx global>{`
                nav.global-navbar,
                footer.global-footer {
                    display: none !important;
                }
            `}</style>
            {children}
        </ProfileProvider>
    );
}
