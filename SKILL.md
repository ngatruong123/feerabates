---
name: develop-feerebates-web
description: Develop, review, test, and maintain the multilingual FeeRebates Next.js application. Use when changing landing pages, dashboard and referral flows, exchange connections, authentication, localization, API clients, shared UI, SEO, Netlify deployment, or TypeScript types in this repository.
---

# Develop FeeRebates web

Read `AGENT.md`. Inspect both localized content and shared components for every UI change.

```bash
npm install
npm run lint
npm run build
```

Keep `messages/en.json` and `messages/vi.json` consistent. Preserve locale routing and verify mobile layouts. Treat environment variables, email credentials and local deployment state as secrets.
