---
name: performance-optimization
description: >-
  Enforces frontend loading speed, runtime smoothness, and Core Web Vitals
  (LCP, CLS, INP) standards. Use this skill when adding media, scripts, data
  loading, lists, filters, animations, or interactive features in this project.
---

# Performance Optimization Guidelines

Keep PaintPlan Basketball fast to load on court mobile networks and smooth during interaction.

## 1. Optimize Media & Lazy-Load
- Prefer lightweight inline SVG or compressed modern formats (`WebP` / `AVIF`) over heavy uncompressed PNG/JPEG assets.
- Set `loading="lazy"` and `decoding="async"` on below-the-fold images; reserve eager loading (and `fetchpriority="high"` if needed) only for the primary above-the-fold LCP element.
- Always declare explicit `width` and `height` (or CSS `aspect-ratio` / SVG `viewBox`) so the browser reserves space before loading.

## 2. Avoid Unnecessary Packages & Heavy Dependencies
- Keep the project dependency-free unless a library solves a substantial problem cleanly. Prefer native browser APIs (`fetch`, `Intl`, `URL`, `localStorage`, CSS Grid/Flexbox, `AbortController`).
- Do **not** add large third-party bundles or duplicate icon/utility libraries alongside Tailwind CDN and Lucide.
- Load optional external scripts **only when needed** (for example, `@supabase/supabase-js` is loaded dynamically only when `supabase-config.js` is configured) and use `defer` or `async` on non-blocking `<script>` tags.
- Keep large static datasets split under `data/*.json` and fetched in parallel (`Promise.all`), never re-inlined into `index.html`.

## 3. Prevent Unnecessary Client Re-Renders
- Call the narrowest render helper needed (e.g., `renderDrillsGrid()`, `renderDailyBanner()`, `renderAccountModal()`) instead of calling `renderAll()` or recreating Lucide icons across the whole DOM on minor state changes.
- Reuse existing caches (`_cachedAllItems`, `_cachedItemMap`, `_soloItemMap`) and invalidate them only when source data actually changes (`_customDrillRev++` or `rebuildStaticDataCaches()`).
- Keep list pagination/windowing limits (e.g., `drillVisibleLimit: 24`, `gamesVisibleLimit: 24`, `athleticVisibleLimit: 24`, `soloVisibleLimit: 24`) instead of rendering hundreds of cards and SVGs at once.
- Use event delegation on stable containers rather than attaching separate listeners to every rendered card.

## 4. Keep Heavy Work Non-Blocking
- Debounce rapid user input and persistence triggers (such as search typing, filter sliders, resize handlers, and `scheduleCloudSync()`).
- Avoid synchronous blocking work on the main thread (no giant loops, repeated `JSON.parse`/`JSON.stringify` on huge objects, or forced synchronous layout reads/writes like interleaving `offsetHeight` with style mutations).
- Prefer GPU-composited CSS properties (`transform`, `opacity`) for transitions and animations instead of animating `top`, `left`, `width`, or `height`.
- Yield or chunk expensive batch work (`requestAnimationFrame` / `setTimeout`) when processing large collections so taps and scrolling stay responsive.

## 5. Protect Core Web Vitals (LCP, CLS, INP)
- **LCP (Largest Contentful Paint ≤ 2.5s):** Keep the hero and primary above-the-fold UI lightweight, avoid blocking startup with non-essential network calls, and serve core assets/data from `sw.js` cache once installed.
- **CLS (Cumulative Layout Shift ≤ 0.1):** Reserve fixed heights/aspect ratios for banners, cards, modals, and SVGs; avoid injecting unreserved banners above content after the user starts reading.
- **INP (Interaction to Next Paint ≤ 200ms):** Keep click/input handlers lean; update immediate visual feedback first and defer heavy computation, network sync, or `lucide.createIcons()` calls when necessary.
