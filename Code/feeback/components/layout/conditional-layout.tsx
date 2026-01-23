'use client';

import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

interface ConditionalLayoutProps {
    children: ReactNode;
    navbar: ReactNode;
    footer: ReactNode;
}

/**
 * Conditionally renders navbar and footer based on the current route.
 * Dashboard routes (starting with /dashboard) will hide the global navbar and footer.
 */
export function ConditionalLayout({ children, navbar, footer }: ConditionalLayoutProps) {
    const pathname = usePathname();

    // Check if current route is a dashboard route (hide navbar/footer for dashboard)
    const isDashboardRoute = pathname?.includes('/dashboard');

    return (
        <>
            {!isDashboardRoute && navbar}
            <main className="min-h-screen">
                {children}
            </main>
            {!isDashboardRoute && footer}
        </>
    );
}
