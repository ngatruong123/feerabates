import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware({
    ...routing,
    localeDetection: false // Force Vietnamese default, no browser auto-detection
});

export const config = {
    // Match all pathnames except for
    // - /api (API routes)
    // - /_next (Next.js internals)
    // - /_vercel (Vercel internals)
    // - favicon.ico, robots.txt, sitemap.xml (common static files)
    // - Other static files with extensions (images, fonts, etc.)
    matcher: ['/((?!api|_next|_vercel|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)']
};
