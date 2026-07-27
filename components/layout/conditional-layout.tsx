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
 * Dashboard and Admin routes will hide the global navbar and footer.
 */
export function ConditionalLayout({ children, navbar, footer }: ConditionalLayoutProps) {
    const pathname = usePathname();

    // Check if current route is a dashboard or admin route (hide navbar/footer)
    const isDashboardRoute = pathname?.includes('/dashboard') || pathname?.includes('/admin');

    return (
        <>
            {!isDashboardRoute && navbar}
            <main id="main-content" className="min-h-screen">
                {children}
            </main>
            {!isDashboardRoute && footer}
        </>
    );
}
