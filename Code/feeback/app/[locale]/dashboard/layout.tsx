'use client';

import { ReactNode } from 'react';

interface DashboardRouteLayoutProps {
    children: ReactNode;
}

export default function DashboardRouteLayout({ children }: DashboardRouteLayoutProps) {
    return (
        <>
            {/* Hide global navbar and footer for dashboard routes */}
            <style jsx global>{`
                nav.global-navbar,
                footer.global-footer {
                    display: none !important;
                }
            `}</style>
            {children}
        </>
    );
}
