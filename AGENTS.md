<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Colour comes only from `src/styles/tokens.css` (`--dp-*`); shadcn variables in `src/styles.css` alias them. Why: single source for dark/light/auto themes.
- Theme is `data-theme` on `<html>`, persisted in localStorage (never cookies). Why: no-cookie policy.
- Backend only via `src/lib/api` (generated client) and admin via `src/lib/supabase.ts` with the anon key; Lovable Cloud stays off. Why: schema owned by the platform repo.
- Routing uses TanStack Router file routes (fixed by the template), not React Router. Why: platform constraint.
- Files stay under 300 lines; shared UI lives in `src/components`.
- Page content is split into feature components and small file routes with shared metadata. Why: keep route definitions focused and every page independently shareable.
- Until the platform client is supplied, screens use explicit in-memory demo fixtures and disabled live actions, never an invented generated client. Why: preview work must not imply real authentication, publishing, verification or billing.
- Hosted and framed quizzes share one browser-only loader for the external custom element; never implement quiz scoring in this repository. Why: the platform owns the trusted widget and its size budget.
- Recharts is imported only by the lazily loaded Analytics feature. Why: keep charts out of other pages' initial bundles.
- Lead-consent rules live in `src/lib/consent-rules.ts` and are unit-tested. Why: consent defaults and versioning are scope requirements, not UI details.
- Bundle budgets are enforced by `scripts/check-budgets.mjs` (`npm run test:budgets`) against the build output. Why: the 200KB/350KB gzip targets must hold on every change.
