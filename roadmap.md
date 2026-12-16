# DevProof web: status

## Done
- [x] Public pages: home, embed guide, directory and detail (live API, SSR), hosted quiz and embed frame (shared widget loader with fallback), verify page with server-rendered social tags and badge image, badge manage (visibility, delete), privacy preferences and confirmation (export and delete).
- [x] Admin: sign-in (GitHub or email link), workspace creation and switcher, four-step setup with domain proof, quiz editor with score-band CTAs, question bank with JSON/CSV/Markdown import, leads with CSV export and deletion, analytics, members, API keys, webhooks, consent versions, usage.
- [x] Demo mode for the admin when Supabase is not configured.
- [x] Pricing and billing removed: DevProof is free; the Usage page shows the monthly abuse limit.
- [x] Lovable removed from the toolchain (plain Vite config, no Lovable error hooks).
- [x] Tests: route matching, rules, consent; Playwright smoke with axe and 390/320 px overflow checks against the local API; bundle budgets.

## Needs accounts (cannot be done in code)
- [ ] Supabase project with GitHub and email sign-in, URL and anon key in the deploy environment.
- [ ] Cloudflare deploy of this Worker on devproof.dev; Lighthouse CI and a manual screen-reader pass on staging.
