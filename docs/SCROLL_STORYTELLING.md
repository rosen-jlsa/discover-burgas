# Four-step scroll storytelling — 24 November 2026

## Audit and reference

The existing `PhoneJourney` already used a passive scroll listener, sticky layout and four quarter-length steps. It conditionally mounted one screen at a time. This caused abrupt replacement, reset screen-local state and offered no synchronized text transition or full reduced-motion alternative. The global reveal system also targeted the phone and copy, competing with the walkthrough's transforms.

The public AEVO website was inspected in a browser at `https://aevoapp.vercel.app/#loop`. Observed: left-hand chapter text, a right-hand smartphone, stage indicators and changing Readiness/Session/Fuel content when scrolling; reverse scrolling returns to the preceding chapter. Borrowed only this presentation principle. No private repository, animation source or framework was inspected, and none is claimed. Earlier local `PhoneJourney` code and release screenshots were available; other private chats were not consulted. AEVO code, screenshots, branding and assets were not copied into the application.

## Implementation

- `src/components/PhoneJourney.tsx`: existing Bulgarian/English stories, real QR endpoint, museum photograph, real page/map links and Google/Apple/Waze handoff remain. All four screens stay mounted. Only the active screen is keyboard-interactive; inactive screens are inert and hidden from accessibility APIs. The map preview remains explicitly identified as illustrative.
- `src/components/PhoneJourney.css`: styles scoped to `.journey-v2`, stable phone dimensions, overlapping text/screens, progress track and local responsive composition. No unrelated section was redesigned.
- `src/lib/journey-timeline.ts`: a pure deterministic four-stage timeline. Each quarter holds its chapter for 65%, then smoothstep blends to the next. It clamps before/after the section and computes the same visual position in either scroll direction.
- `src/components/MotionEffects.tsx`: skips the walkthrough so the general reveal animation cannot transform its sticky ancestors or overwrite its own movement.

Native CSS sticky, `requestAnimationFrame`, passive native scrolling, `ResizeObserver` and media queries are used. No GSAP, Motion or other dependency was added. Layout is measured on resize/entry/pageshow; scroll frames write opacity/transforms and a progress variable. React state changes only when the active chapter or fallback mode changes, not every scroll tick. Repeated progress values outside the section are ignored. Observers, listeners and pending frames are cleaned up.

The sticky container occupies the available viewport below the header, while the outer section supplies 420svh of scroll distance. Text and phone use the same interpolated timeline. The scan line also follows scroll progress. No wheel/touch event is intercepted or cancelled. After the final chapter, the sticky container reaches its natural boundary and the page continues. A keyboard-operable Skip walkthrough link jumps beyond the section. If focus is in a phone screen that becomes inactive, it is moved to the section heading without changing scroll position.

## Responsive and fallback behavior

Desktop/tablet: two columns, copy left and phone right. At 760px and below: heading/caption/progress above a smaller phone; the phone adapts to the available row height. At viewport heights of 640px or less (including common landscape layouts), reduced-motion preference, or without JavaScript, the section becomes a normal flowing guide with all four screens and links available. Media preference changes are handled while the page is open.

## Validation

Commands: `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`.

The timeline tests cover invalid progress, endpoints, continuity at chapter boundaries, monotonic forward progress and identical reverse mapping. Browser tests cover all four stages forward/reverse; overlapping intermediate opacity; fast jumps; mounted image identity; stable section height; fixed viewport placement; release after stage four; screen bounds; no horizontal overflow; real external directions URL; native wheel / Chromium-emulated touch; keyboard skipping; reduced motion and live preference changes; short landscape; and JavaScript-disabled fallback.

Actual rendered captures are in `screenshots/journey-v2`, with four stages at 375, 390, 768, 1024 and 1440px. Test outcomes are recorded in `QA_REPORT.md`.

## Limitations

Touch tests use Chromium device emulation, not a physical iPhone/Android device. No Safari-specific, real-device GPU, FPS or field Core Web Vitals result is claimed. Very short screens deliberately use the static guide. The JavaScript-disabled test isolates the actual server-rendered section and its styles: the existing full Next.js route uses a streamed loading boundary that can remain on Loading without JavaScript. This work does not claim to fix whole-site JavaScript-free delivery. This increment does not deploy to Vercel or complete the separate Google/Bing ownership and sitemap submission work.
