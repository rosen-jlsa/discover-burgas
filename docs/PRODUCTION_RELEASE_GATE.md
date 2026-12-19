# Production release gate — 2026-12-19
Production branch: feature/backend-production-core; current Vercel deployment: a224e1ba82d66dd8e8f2935df8cb10056b6c8b35. Do not deploy the older main branch or merge Dependabot PR #1 into production: production package.json is already Next 16.4.6.

## Evidence
- Production https://discover-burgas.vercel.app/api/health returned 200, backend=supabase, database=ready, reportSubmission=server-configured.
- Vercel project lists a verified domain and READY production deployment. Required production environment variable names were present; secrets classified sensitive. Never print their values.
- Supabase is ACTIVE_HEALTHY; security advisor returned zero lints; all inspected public tables have RLS.
- Production QR SVG endpoint returned 200. Historical QA documents a PNG decode; repeat it against the current deployment and scan a physical print on Android and iOS before release.
- The previous QA report is historical, not evidence for the new commit. No current push workflow run was returned.

## Release steps (must be evidenced, not assumed)
1. Review this PR and run Quality workflow. All app, browser, and database jobs must pass; inspect failures, do not disable assertions.
2. Run current dependency audit; review all advisories. Reconcile main with the active production branch in a separate reviewed PR.
3. Deploy the validated commit with existing production environment. Smoke test public pages, health, API, QR and report authorization. Confirm the deployment SHA.
4. Decode each available production QR PNG and check exact stable HTTPS origin and slug. Scan printed examples with Android and iOS cameras on cellular data.
5. Run Lighthouse mobile and desktop on homepage, map and landmark page. Suggested gates: mobile performance >= 80, accessibility >= 95, LCP <= 2.5s, CLS <= 0.1. Record raw reports; investigate regressions.
6. Run a bounded load test against an isolated preview/staging instance, not production. Start 1 req/s and ramp to 5 req/s for 60s; require no 5xx and record p95 latency. Obtain authorization for greater traffic.
7. Configure uptime check with alerting for HTTPS /api/health (require status=ok, backend=supabase, database=ready), and review Vercel runtime errors. Alert destination and successful test alert required.
8. Export a protected database backup; restore into isolated disposable DB and compare table counts and representative content/constraints. Do not restore into production.
9. Set a daily Supabase Cron cleanup for issue reports older than 90 days; confirm pg_cron job and run history. Do not delete fresh reports or include visitor data in logs. Verify privacy policy accurately describes retention.
10. Manually test keyboard navigation, screen reader (TalkBack/VoiceOver), zoom, contrast, map fallback, optional geolocation and external links. Review analytics consent, data flow, retention and image/source attribution before public rollout.

## Rollback
Keep the last known READY deployment. If post-deployment checks fail, roll back to that deployment; do not revert database migrations blindly. Record exact deployment and commit IDs.
