# Performance fixes and optimistic UI

## Query audit

The public read paths were reviewed in `src/lib/backend.ts`, the route handlers and the Supabase-backed report/rate-limit operations. The central walking route has five stops.

| Entry point | Before (cold database calls) | After | Change |
| --- | ---: | ---: | --- |
| `GET /api/routes/[slug]` | 2 + N (7 for five stops) | 2 | Fetch published routes and landmarks in parallel. Resolve every ordered stop via a slug map; reject routes with missing/unpublished stops. |
| Route page | Route query plus repeated catalogue access | 2 | Reuse the same catalogue snapshot, also shared by metadata. |
| `GET /api/places/[slug]/nearby` | 2 | 1 | Resolve the origin and Haversine results from the same published catalogue. |
| Landmark metadata / detail / QR | Independent slug and catalogue reads | Shared catalogue | Request-scoped React memoization and tagged Next data cache. |
| Search | 1 | 1 | Database filters, full-text search, exact count and bounded range; add a deterministic slug tie-break. |

The report insert/replay and rate-limit operations are bounded by design; no per-row query loops were found there. Google Places photographs are separate external, visibility-triggered calls and intentionally remain uncached under provider rules. Map tiles remain viewport-managed by Leaflet. The current catalogue is small (14 landmarks); a larger regional catalogue should switch detail/nearby reads to indexed point queries and route hydration to a single `IN` query or SQL join to avoid downloading the entire catalogue. Supabase row-limit configuration must also be considered before scaling beyond its current size.

## Database indexes

The existing schema already covers the primary/unique slug and ID keys, `search_document` (GIN), `status/category/area/municipality`, localized names, verification date, issue-report creation time and idempotency key, plus the rate-limit composite primary key. The new additive migration adds these indexes:

| Index | Columns | Predicate / purpose |
| --- | --- | --- |
| `landmarks_published_name_bg_slug_idx` | `name_bg, slug` | Published BG alphabetical pagination |
| `landmarks_published_name_en_slug_idx` | `name_en, slug` | Published EN alphabetical pagination |
| `landmarks_published_verified_slug_idx` | `last_verified_at DESC, slug` | Published verification-date pagination |
| `landmarks_published_slug_idx` | `slug` | Published catalogue ordering |
| `cultural_routes_published_slug_idx` | `slug` | Published route ordering |
| `request_rate_limits_window_started_idx` | `window_started_at` | Expired rate-limit cleanup |

A clean local PostgreSQL instance was initialized, all migrations applied with the necessary Supabase role/function stubs, and the repository seed loaded (14 landmarks, 3 routes). All six indexes were present. With sequential scans disabled for this diagnostic on the small fixture, PostgreSQL selected the new composite name and verification indexes. On 14 rows, the optimizer may reasonably choose a sequential scan in normal use. No production query latency or throughput improvement is asserted from this test.

## Cache and invalidation

Published landmarks and routes share a `public-catalogue` Next Data Cache tag with a 300-second revalidation interval. React memoization deduplicates reads within server renders. Arbitrary search parameters are queried directly to avoid filling the cache with unbounded search keys. Public HTTP responses require revalidation so they cannot outlive explicit catalogue invalidation in a separate CDN cache. Health, reports, admin and transient Google data use no-store. Static menu/settings definitions are compiled with the release.

For production, configure the same strong, server-only `CONTENT_REVALIDATION_SECRET` on the application and seed environment. Set `CONTENT_REVALIDATION_URL` in the seed environment to the deployment origin. `npm run supabase:seed` invalidates the tag after successful writes. For authorized edits outside the seed script, POST `/api/admin/revalidate-content` with `Authorization: Bearer <secret>` after the write commits (e.g. from a trusted publishing workflow). This expires the tag immediately for the next read. An unauthorized request returns 401. Without that configuration, ordinary time-based revalidation remains available. The intentionally downloaded offline stories continue to reflect the date of their download.

## Images and optimistic interactions

- Deferred scroll-book photos use native lazy loading. All standard Next images already default to lazy; route stops, galleries, cards and venues reserve their space using fill containers with explicit dimensions or aspect ratios. Hero photos receive high fetch priority when relevant. Offline photos now reserve a 4:3 frame and are lazy-loaded.
- Favorites already update immediately through browser-local storage and synchronize across components. A failed storage write now leaves the existing state intact and shows an accessible localized error.
- Issue reports immediately show a pending receipt while the request runs in the background. The form draft is restored if the request fails or times out. Confirmation appears only after server success. Retries reuse their idempotency key for an identical body; changed content receives a new key. In-flight duplicate submissions are prevented.
- Offline story downloads remain pending until the actual file is stored, so a failed download never appears as saved.

## Verification

- `npm run lint` and `npm run typecheck` passed.
- `npm test`: 25 passing tests, including actual route-handler query count, nearby query count, missing-stop exclusion and protected cache invalidation.
- Production build (manifest mode): passed; 91 static pages generated.
- `tests/performance.spec.ts`: 10 passing Chromium browser tests across 375, 390, 768, 1024 and 1440 widths; checks immediate pending feedback, draft rollback, idempotent retry, and image lazy-loading attributes.
- Selected existing `tests/app.spec.ts`: 7 passing desktop tests covering the QR route, favorites, routes, public APIs, issue reporting, sensitive cache headers and service worker API policy.
- Local PostgreSQL migrations, seed, index catalogue inspection and representative EXPLAIN: passed. Supabase pgTAP suite was extended; pgTAP itself is absent from the standalone local PostgreSQL installation.

The production migration and hosting environment configuration are release steps. This change is prepared for review in a pull request; no production deployment or real visitor performance measurements are included.

## Production migration verification

Supabase recorded `performance_query_indexes` as version `20261226233011`. The migration names in this repository now match the hosted migration history, including the earlier `20261115125012_backend_contracts_and_search` migration. All six production indexes were confirmed valid and ready in `pg_index`. A fresh database also successfully applied the full migration sequence without a hosted-only `rls_auto_enable` helper. GitHub Quality application and database jobs passed for commit `8199d06`.
