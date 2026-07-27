# FeeRebates Web — Agent Guide

## Scope

This is a multilingual Next.js application for trading-fee rebates, referrals, exchange connections, dashboard data and marketing content.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Architecture

- `app/[locale]/`: localized App Router pages.
- `components/`: landing, auth, dashboard and shared UI.
- `messages/en.json`, `messages/vi.json`: UI translations.
- `lib/api.ts`: backend API client.
- `types/`: shared API and notification types.
- `hooks/`: authentication, admin and API hooks.

## Rules

- Update English and Vietnamese copy together.
- Preserve locale-aware links and routing.
- Keep API types synchronized with `lib/api.ts`.
- Never commit `.env`, `.env.local`, `.next`, `.netlify` or build caches.
- Run lint and build before committing functional UI changes.
