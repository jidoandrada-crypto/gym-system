# Cloudflare Pages Deployment

The frontend is a Vite SPA. Configure Cloudflare Pages with:

- Root directory: `frontend`
- Framework preset: `Vite`
- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: `20` or newer

Deploy manually from the repository root:

```bash
npm install
npm run build
npx wrangler pages deploy frontend/dist --project-name=gym-system
```

The SPA redirect is included in `frontend/public/_redirects`.
