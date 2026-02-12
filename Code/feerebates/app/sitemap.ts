import { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://gleaming-begonia-816c08.netlify.app';

export default function sitemap(): MetadataRoute.Sitemap {
    const locales = ['en', 'vi'];
    const lastModified = new Date();

    // Static pages
    const staticPages = [
        '',
        '/about',
        '/exchanges',
        '/crypto-rebates',
        '/forex-rebates',
        '/blog',
        '/login',
        '/signup',
        '/forgot-password',
    ];

    // Exchange detail pages
    const exchanges = [
        'binance',
        'okx',
        'bybit',
        'bingx',
        'bitget',
        'mexc',
        'kucoin',
        'gate-io',
    ];

    const sitemap: MetadataRoute.Sitemap = [];

    // Add static pages for each locale
    for (const locale of locales) {
        for (const page of staticPages) {
            sitemap.push({
                url: `${BASE_URL}/${locale}${page}`,
                lastModified,
                changeFrequency: page === '' ? 'daily' : 'weekly',
                priority: page === '' ? 1.0 : 0.8,
            });
        }

        // Add exchange detail pages
        for (const exchange of exchanges) {
            sitemap.push({
                url: `${BASE_URL}/${locale}/exchanges/${exchange}`,
                lastModified,
                changeFrequency: 'weekly',
                priority: 0.7,
            });
        }
    }

    return sitemap;
}
