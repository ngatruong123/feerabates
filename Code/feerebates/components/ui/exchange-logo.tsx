import { memo } from 'react';
import { EXCHANGE_LOGOS } from '@/lib/data/exchange-logos';

interface ExchangeLogoProps {
    slug: string;
    className?: string;
}

export const ExchangeLogo = memo(function ExchangeLogo({ slug, className = 'w-12 h-12' }: ExchangeLogoProps) {
    const logoSvg = EXCHANGE_LOGOS[slug as keyof typeof EXCHANGE_LOGOS];

    if (!logoSvg) {
        return <div className={`${className} bg-white/10 rounded-lg`} />;
    }

    return (
        <div
            className={`${className} flex items-center justify-center`}
            dangerouslySetInnerHTML={{ __html: logoSvg }}
            aria-label={`${slug} exchange logo`}
            role="img"
        />
    );
});
