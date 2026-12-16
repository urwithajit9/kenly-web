# DevProof pages

- [x] Public navigation, Pricing (no invented prices) and EmbedGuide.
- [x] Directory list/detail and four verification states with explicit demo data.
- [x] Hosted quiz and embed frame share the external widget loader, with failure fallback.
- [x] Badge management and privacy confirmation screens; live actions locked.
- [x] Admin demo layout, four-step setup, quiz editor and JSON question import/editing.
- [x] Demo Leads with filtering/CSV, lazy-loaded Analytics, Settings and Billing screens.
- [x] Page smoke tests, desktop/390px/320px overflow checks, dark-theme axe checks and scope-rule tests.
- [x] Privacy preferences page: unticked-by-default consent with version/date, disabled live request actions, working local-data clearing; consent rules unit-tested.
- [x] Bundle budget check (scripts/check-budgets.mjs, npm run test:budgets) against the 200KB public / 350KB admin gzip targets; Lighthouse CI config for public pages; cross-origin CSP embed fixture scaffold (e2e/embed-csp.html).

## Blocked on external dependencies (cannot be built here)
- [ ] Live integration: needs the supplied generated API client, reachable platform widget and external admin configuration. Includes real sign-in/tenant switching, API directory/verification, publishing/domain proof, badge/privacy actions, CSV/Markdown import, and billing plans/checkout.
- [ ] Launch certification: needs the live staging flow, the platform widget (also for the CSP fixture to prove anything), performance CI runs and manual screen-reader review.