'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export function ReadingProgressBar() {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const updateProgress = () => {
            const scrolled = window.scrollY;
            const total = document.documentElement.scrollHeight - window.innerHeight;
            const percentage = (scrolled / total) * 100;
            setProgress(Math.min(100, Math.max(0, percentage)));
        };

        window.addEventListener('scroll', updateProgress);
        updateProgress(); // Initial call

        return () => window.removeEventListener('scroll', updateProgress);
    }, []);

    return (
        <div className="fixed top-0 left-0 right-0 z-50 h-1">
            <div
                className="h-full bg-gradient-to-r from-cyan-500 to-lime-500 transition-all duration-150"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}
