# devproof-web

The DevProof web app: TanStack Start (React, SSR on Cloudflare Workers), Tailwind, shadcn/ui.

```sh
bun install
cp .env.example .env.local        # point at a local or staging API
bun run dev                       # http://localhost:8080
bun run test && bun run test:budgets
```

For a fully local setup run the API from devproof-platform
(`pnpm --filter @devproof/api dev:node`, which also serves the widget at `/widget.js`) and set
`VITE_API_URL=http://localhost:8787` and `VITE_WIDGET_URL=http://localhost:8787/widget.js`.
`e2e/pages_smoke.py` then checks every page with Playwright and axe.

Deploy: `bun run build`, then `npx wrangler deploy` (nitro writes a redirected Wrangler config that
points at `.output/server`; the Worker name and domain come from `wrangler.json`). GitHub Actions
deploys `main` to staging and `v*` tags to production; see `.github/workflows/`. See AGENTS.md for
project rules.
