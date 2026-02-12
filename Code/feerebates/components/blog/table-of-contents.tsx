'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface Heading {
    id: string;
    text: string;
    level: number;
}

interface TableOfContentsProps {
    content: string;
}

export function TableOfContents({ content }: TableOfContentsProps) {
    const [headings, setHeadings] = useState<Heading[]>([]);
    const [activeId, setActiveId] = useState('');

    useEffect(() => {
        // Extract headings from markdown content
        const headingRegex = /^(#{1,3})\s+(.+)$/gm;
        const matches = [...content.matchAll(headingRegex)];

        const extractedHeadings: Heading[] = matches.map((match, index) => ({
            id: `heading-${index}`,
            text: match[2],
            level: match[1].length
        }));

        setHeadings(extractedHeadings);
    }, [content]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setActiveId(entry.target.id);
                    }
                });
            },
            { rootMargin: '-20% 0% -80% 0%' }
        );

        // Observe all heading elements
        headings.forEach(heading => {
            const element = document.getElementById(heading.id);
            if (element) observer.observe(element);
        });

        return () => observer.disconnect();
    }, [headings]);

    if (headings.length === 0) return null;

    return (
        <aside className="sticky top-24 w-64 hidden lg:block">
            <div className="p-6 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xl">
                <h4 className="text-sm font-bold mb-4 text-muted uppercase tracking-wider">
                    Table of Contents
                </h4>
                <nav className="space-y-2">
                    {headings.map(heading => (
                        <a
                            key={heading.id}
                            href={`#${heading.id}`}
                            className={cn(
                                'block py-2 text-sm transition-colors',
                                heading.level === 2 ? 'pl-0' : 'pl-4',
                                heading.level === 3 ? 'text-xs' : '',
                                activeId === heading.id
                                    ? 'text-lime-400 font-semibold border-l-2 border-lime-400 -ml-px pl-3'
                                    : 'text-muted hover:text-foreground border-l-2 border-transparent -ml-px pl-3'
                            )}
                        >
                            {heading.text}
                        </a>
                    ))}
                </nav>
            </div>
        </aside>
    );
}
