'use client';

import { ProfileProvider } from '@/contexts/ProfileContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <ProfileProvider>
            {children}
        </ProfileProvider>
    );
}
