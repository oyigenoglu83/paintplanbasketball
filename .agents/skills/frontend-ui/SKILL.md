---
name: frontend-ui
description: >-
  Applies PaintPlan Basketball's frontend UI and responsive design standards.
  Use this skill whenever designing, creating, styling, or modifying any screen,
  page, modal, card, banner, navigation element, or interactive component in
  this project.
---

# Frontend UI Design Standards (PaintPlan Basketball)

Follow these rules for every screen, component, modal, and layout change in `paintplan-basketball`.

## 1. Mobile-First Layout
- Author base styles for small mobile viewports first (`375px`), then progressively enhance with Tailwind breakpoints (`sm:640px`, `md:768px`, `lg:1024px`, `xl:1280px`, `2xl:1536px`).
- Prefer single-column vertical stacking on mobile (`flex-col`, `grid-cols-1`) before expanding into multi-column grids on tablet/desktop.
- Keep above-the-fold content focused: avoid tall stacked banners or oversized padding that pushes primary actions below the fold on mobile.

## 2. Touch Targets (Minimum 44×44px)
- Every interactive control—buttons, icon buttons, nav tabs, filter chips, links, `<summary>`, and form checkboxes/inputs—must have a minimum hit area of `44×44px` (`min-h-[44px] min-w-[44px]`).
- Maintain comfortable spacing (`gap-1.5` or `gap-2` minimum) between adjacent tap targets so users on court do not mis-tap.
- Include clear keyboard focus indicators (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500` in Coach mode, `focus-visible:ring-teal-500` in Solo mode).

## 3. Clear Visual Hierarchy & Minimal Clutter
- Highlight **one** clear primary action per card, modal, or hero section; keep secondary actions visually subdued (ghost/outline or subtle fill).
- Distinguish levels consistently using size, weight, and ink tokens:
  - Primary headings/titles: `font-extrabold` / `font-bold`, `--pp-ink` (`#0f172a`)
  - Body text: `--pp-ink-secondary` (`#334155`)
  - Metadata/captions: `text-xs` / `text-[11px]`, `--pp-ink-muted` (`#64748b`)
- Avoid redundant badges, stacked decorative borders, duplicate labels, or unnecessary explanatory walls of text. Collapse secondary/advanced options into `<details>` or progressive drawers when appropriate.

## 4. Consistent Spacing & Color Tokens
Reuse PaintPlan's existing CSS custom properties from `index.html` (`:root`) and Tailwind's 4px spacing scale instead of introducing arbitrary hex colors or random pixel values:

- **Surfaces & Borders:** `--pp-bg` (`#f6f8fb`), `--pp-surface` (`#ffffff`), `--pp-surface-subtle` (`#f8fafc`), `--pp-surface-muted` (`#f1f5f9`), `--pp-surface-dark` (`#0f172a`), `--pp-border` (`#e2e8f0`), `--pp-border-strong` (`#cbd5e1`).
- **Brand / Mode Accents:**
  - Coach / primary: `--pp-accent` (`#ea580c`), `--pp-accent-hover` (`#c2410c`), `--pp-accent-soft` (`#fff7ed`), `--pp-accent-border`.
  - Solo mode: Tailwind `teal-700` / `teal-500` / `teal-50` / `teal-200`.
  - Games & Athletic accents: `--pp-games-border`, `--pp-ath-border`.
- **Shape, Depth & Focus:** `--pp-radius-sm` (`0.625rem`), `--pp-radius` (`1rem`), `--pp-radius-lg` (`1.25rem`), `--pp-shadow-sm`, `--pp-shadow-md`, `--pp-shadow-lg`, `--pp-ring`.
- **Spacing:** Match container rhythm (`max-w-7xl mx-auto px-3 sm:px-6`, card padding `p-3.5 sm:p-5`, section gaps `space-y-2.5 sm:space-y-4`).
- **Localization:** Add user-facing text in both `tr` and `en` inside `I18N` and ensure both languages fit without breaking layout.

## 5. Zero Overflow Across Key Breakpoints
Guarantee no unintended horizontal scrolling (`document.documentElement.scrollWidth <= window.innerWidth`) at:
- **`375px`** (mobile)
- **`768px`** (tablet)
- **`1440px`** (desktop)

Practical guards:
- Add `min-w-0` to flex/grid children that contain text so `truncate` or wrapping works.
- Pair `truncate` with a `title` attribute when truncating meaningful names (e.g., drill titles, club names).
- Use `max-w-full`, `flex-wrap`, or explicitly scoped `overflow-x-auto` only on intentional horizontal chip strips/tables—never let the whole page overflow.
- Keep images and SVGs responsive (`max-w-full h-auto` or explicit `w-full` with `viewBox`).
- When toggling visibility alongside responsive display classes (e.g., `md:inline-flex`), also toggle the HTML `hidden` attribute (`el.hidden = true/false`) so `[hidden] { display: none !important; }` prevents Tailwind responsive utilities from overriding `.hidden`.

## 6. Verification Checklist
Before finishing any UI change:
1. Check layout at **`375px`**, **`768px`**, and **`1440px`** for horizontal overflow, clipping, and awkward wrapping.
2. Confirm interactive elements meet the **`44×44px`** touch target minimum (unless the user explicitly requested a compact exception).
3. Verify visual hierarchy (one clear primary action, readable contrast, no clutter).
4. Verify both **TR** and **EN** copy, and **Coach** / **Solo** mode styling when applicable.
5. Confirm zero console errors after rendering and interacting with the component.
