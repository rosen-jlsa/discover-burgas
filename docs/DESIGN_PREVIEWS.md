# Discover Burgas design previews

## Routes

- `/bg/preview`, `/en/preview`: light Discovery Studio experiment. Public BP&O layout observations inform the fixed five-part header, dashed navigation capsule, introductory copy, dimensional billboard, oversized manifesto, oval photograph and large closing typography. Deimos informs the drifting book collection and rotating selection.
- `/bg/beta`, `/en/beta`: separate Aevo reference experiment, with a capsule header, phone hero, six scroll-driven screens, collection chart, temporary route editor, source explanation, QR and phone gallery.
- The existing homepage, maps, published stories and API remain available at their original URLs.

These are independently implemented previews, not certified pixel-identical copies. BP&O's original WebGL models, textures, fonts, photography, business copy and complete animation choreography have not been redistributed. Its projects/contact pages are not cloned. Aevo's service, account system and source code are not reproduced.

## Reference research

Reviewed public references: https://www.bpco.kr/, https://deimos.evilrabbit.com/, https://aevoapp.vercel.app/ . Public BP&O homepage HTML and linked CSS/JavaScript were retrieved to ignored `artifacts/reference/bpco/` for inspection. This is a homepage asset capture, not a crawl of every route, backend access, or a source repository export. Those files are excluded from Git and are not imported by the application.

## Book interactions

The library derives volumes from all published landmark records and the existing curated hospitality manifest: 14 landmarks and 10 venues at implementation time. It does not claim complete coverage of Burgas region.

- Eight landmark volumes appear on a continuously rotating CSS 3D carousel.
- Every volume appears in a searchable, filterable book grid, including venues.
- A cover opens a native modal dialog with the record summary, source, verification date, photo attribution where available and real story/map link.
- Native modal focus containment, Escape dismissal and focus restoration are retained.
- Hover/focus pauses the carousel. A separate pause control stops the carousel and grid motion.
- Reduced-motion preference disables animation and hides the rotating duplicate selection; all volumes remain in the grid.
- Existing licensed landmark images are reused. Venue covers use explicitly graphic artwork, not invented documentary photos.
- Venue ratings in the existing manifest remain historical snapshots. This change does not reverify visitor information or scrape Google photographs.

## Preview demonstration

1. Open `/bg/preview` and scroll through the spatial billboard and city manifesto.
2. Open the map link to demonstrate real landmark discovery, then return.
3. Scroll to the library; pause rotation and open a book.
4. Close with Escape; search `Fabric` to demonstrate venue filtering and its Google Maps link.
5. Clear search, select landmarks and open a full story.
6. Return to the preview QR section and open the printable sign. QR URLs still use the application's configured base URL; localhost is not reachable from an ordinary separate phone.
7. Switch to English from the fixed header.

Screenshots from actual Playwright rendering are in `screenshots/studio/` and `screenshots/beta/`. Verification results are recorded below after execution. No deployment is implied by these local preview routes.


## Executed verification

- Production build: passed, 66 generated pages.
- ESLint: passed.
- Vitest: 9 files, 18 tests passed.
- Browser regression (`app`, `journey`, `beta`, `studio`): 121 passed, 24 skipped by existing test guards. No skipped test is counted as passed.
- Final studio rerun after carousel interaction and header-contrast fixes: all 10 passed across 375, 390, 768, 1024 and 1440 px.
- Studio tests cover cover-to-dialog navigation, carousel selection, pause, Escape/focus restoration, real destination URLs, search, empty state/reset, category selection, English, reduced motion, horizontal overflow and automated WCAG A/AA checks.
- Automated accessibility findings were corrected: header labels over the dark library and muted phone-tab labels in the separate beta.

This does not establish pixel parity with the references, complete WCAG compliance, physical smartphone QR testing, complete regional business coverage or a production deployment. The previews use the existing backend/content loader; the local browser suite selects the manifest backend for repeatable tests.

## Motion revision — 25 November 2026

The first preview understated the reference's motion. Its mobile billboard rule also replaced the scroll transform with a static angle. The revision replaces this with observable scene choreography:

- Header and introductory text enter on load; the dimensional billboard rises into view over 1.8 seconds and then gently floats.
- The opening is pinned for a 270svh scroll track. Scroll rotates, enlarges and moves the billboard while the intro and information stamp fade.
- Oversized manifesto typography and chrome-style decorative symbols move independently.
- Three full-screen editorial chapters advance horizontally across a 340svh native vertical scroll track, with a progress line and real story/map/route links.
- An oval image expands into a panorama, followed by a continuous typography ribbon.
- The book carousel rotates over 38 seconds. Modal openings unfold in perspective.
- A fixed motion toggle stops movement and exposes the chapters as a normal vertical document. Reduced-motion preferences receive the same readable alternative automatically.
- Touch devices no longer receive the mouse hover lift that could move a book away during a tap. Modal information stays visible with animations paused.

`useStudioMotion.ts` caches section geometry, uses a ResizeObserver for layout changes, and updates CSS scene properties through requestAnimationFrame. It does not intercept wheels, touch scrolling, browser navigation or write scroll positions. The capture script's scroll automation is for recording only.

Executed after the revision: production build passed; full lint passed, followed by a clean targeted lint after the final edit; all 15 studio browser tests passed at five widths. The new tests compare actual transform matrices over time and after scroll, verify the pinned scene position, and check modal visibility after pausing. A recorded run reported no page errors.

Run `node scripts/capture-studio-motion.mjs` with the preview running on port 3001 (or set PREVIEW_URL). It captures actual browser frames to `screenshots/studio/motion-preview.webm` and scene PNGs. This is an implemented motion adaptation, not a claim that the original agency's 3D assets or every original transition has been reproduced identically.

## Opening book and shelf revision

This revision supersedes the initial billboard and rotating duplicate carousel described above.

- The studio palette now uses the requested coral `#FF3D19`, peach `#FF8A75`, ink `#030616` and paper `#ECECEC`. Alpha variants provide shadows and shading; documentary photographs retain their original colours.
- The homepage opens with a closed hardback. A 420svh native scroll track opens the cover, turns three double-sided leaves and reveals a final map CTA. Each leaf presents an existing landmark with its licensed photograph, description and actual detail-page link.
- The reverse sides illustrate scanning a demonstration QR sign, reading a sourced story and continuing with navigation. These miniature phone animations are explanations, not a live camera scanner.
- Page stacks, inset spine shading, perspective transforms, page edges and layered contact/drop shadows establish depth. Inactive page links are inert; reduced motion exposes the content as a normal card document.
- The lower catalogue is now a horizontal shelf with larger covers, spines, page edges and shadows. The duplicate carousel is removed. Native touch/trackpad scrolling and previous/next controls are available.
- The shelf drifts at approximately 25 CSS pixels per second and reverses at its ends. Hover, keyboard focus, the pause controls and reduced-motion preferences stop automatic movement. Arrow-button interaction also pauses it. Mouse movement tilts the pointed book; touch devices retain stable tap targets.
- Search/filter changes reconnect the shelf animation, including recovery from an empty result.

Verification: production build and targeted ESLint passed. All 20 studio Playwright tests passed across 375, 390, 768, 1024 and 1440 px. Tests now verify a real page link after opening the cover, observable automatic shelf displacement and its pause state, in addition to the previous discovery, modal, language, reduced-motion and automated accessibility checks. Updated captures include `*-book-open.png` and `*-shelf.png`.
