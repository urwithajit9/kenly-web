# devproof-web

Hand-maintained web app for devproof.dev: marketing pages, directory, hosted quiz and embed
pages, badge verify and manage pages, privacy pages, and the tenant admin under `/app`.
It was started in Lovable; Lovable is no longer part of development (see devproof-platform
`docs/adr/0003-no-lovable.md`).

## Project rules
- Colour comes only from `src/styles/tokens.css` (`--dp-*`); shadcn variables in `src/styles.css` alias them. Why: single source for dark/light/auto themes.
- Theme is `data-theme` on `<html>`, persisted in localStorage (never cookies). Why: no-cookie policy.
- Public data comes only through `src/lib/api` (client generated from devproof-platform's OpenAPI file, never edited by hand). Admin data goes through `src/lib/repo`, which uses `src/lib/supabase.ts` with the anon key under RLS. Never a service-role key. Why: the schema and the API belong to the platform repo.
- No SQL, migrations or database functions here; change them in devproof-platform.
- Routing uses TanStack Router file routes; pages render on the server (TanStack Start on Cloudflare Workers), so each route sets its own title, description, `og:*` and robots tags in `head()`, from loader data where the page is dynamic.
- Without `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` the admin runs on `src/lib/repo/demo.ts` (in-memory, labelled DEMO). Public pages always use the API.
- `src/lib/shared/*` is synced from devproof-platform `packages/shared`; change it there.
- Hosted and framed quizzes share one browser-only loader for the external `<devproof-quiz>` element; never implement quiz scoring in this repository.
- Recharts is imported only by the lazily loaded Analytics feature.
- Badge wording says what happened (track, score, questions, date, author) and never "certified" or "verified competence".
- Files stay under 300 lines (shadcn primitives in `components/ui` excepted); shared UI lives in `src/components`.
- Bundle budgets are enforced by `scripts/check-budgets.mjs` (`npm run test:budgets`): 200 KB public / 350 KB admin gzip.

## Regenerating the API client
The platform's deploy workflow opens a pull request here when the contract changes. By hand:
`cp ../devproof-platform/packages/shared/openapi.json src/lib/api/ && npx openapi-typescript src/lib/api/openapi.json -o src/lib/api/schema.d.ts`
