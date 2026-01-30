import type { Config } from 'tailwindcss';

export default {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                background: '#1a1d28',
                foreground: '#e8e9ed',
                muted: '#8a8c98',
                surface: '#222530',
                elevated: '#2a2d38',
                border: 'rgba(255, 255, 255, 0.1)',
                cyan: {
                    400: '#5dd4dd',
                    500: '#38bec9',
                },
                emerald: {
                    400: '#54d0a1',
                    500: '#38b98a',
                },
                orange: {
                    400: '#f5a962',
                    500: '#f39746',
                },
                red: {
                    400: '#ef6f6f',
                    500: '#ea5555',
                },
            },
            fontFamily: {
                sans: ['var(--font-sans)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
                display: ['var(--font-display)', 'Space Grotesk', 'system-ui', 'sans-serif'],
            },
            borderRadius: {
                lg: '12px',
                xl: '24px',
            },
            keyframes: {
                'accordion-down': {
                    from: { height: '0' },
                    to: { height: 'var(--radix-accordion-content-height)' },
                },
                'accordion-up': {
                    from: { height: 'var(--radix-accordion-content-height)' },
                    to: { height: '0' },
                },
            },
            animation: {
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out',
            },
            backdropBlur: {
                md: '12px',
            },
        },
    },
    plugins: [],
} satisfies Config;
