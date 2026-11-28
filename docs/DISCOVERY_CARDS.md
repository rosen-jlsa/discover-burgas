# Discovery cards — 28 November 2026

The collection on the homepage now uses photographic flip cards instead of miniature 3D books. The opening book at the top of the homepage remains unchanged.

- Three full-size cards on desktop, two on tablet and one with a glimpse of the next card on a phone.
- Front: real licensed photograph where available, place name, area and a discovery prompt.
- Back: existing sourced summary, place-details action, external navigation and a return-to-photo control. This is a flashcard-style reveal, not a scored quiz with invented facts.
- Native horizontal scrolling and touch gestures, previous/next controls and keyboard arrows. No autoplay.
- Optional complete photo grid, existing search/category controls, BG/EN context, source disclosure and detail dialog remain available.
- Hidden faces are inert. Focus moves to the revealed controls, returns to the front when turned back, and is restored after closing details. Reduced motion removes the visual flip transition.
- HTML and CSS replace the collection's canvas dependency; no WebGL initialization or GPU texture upload is needed. The former BookScene source remains preserved but is no longer imported by the collection.
- Venues without licensed images keep explicitly illustrative covers.

Implementation: `src/components/studio/SpatialLibrary.tsx` and `discovery-cards.css`. Interaction coverage is in `tests/experience.spec.ts` and `tests/studio.spec.ts`; actual captures are in `screenshots/cards/`.

Validation: production build, ESLint and TypeScript passed. **40 browser checks passed** across 375, 390, 768, 1024 and 1440 px, including flip/reverse, focus restoration, details, grid mode, categories, empty results, language context, keyboard scrolling, reduced motion, landscape and automated serious/critical accessibility checks. Early checks found an overridden button text color and an accessible-name mismatch; both were corrected before the final successful run. Log: `artifacts/cards-browser-final.log`.
