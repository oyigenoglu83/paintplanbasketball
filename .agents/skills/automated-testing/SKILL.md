---
name: automated-testing
description: >-
  Guides writing resilient, non-flaky automated tests for critical user flows
  (authentication, form submission, core interactions). Use this skill whenever
  adding, updating, or running end-to-end, browser, or UI integration tests in
  this project.
---

# Automated Testing Guidelines

Write fast, deterministic, low-maintenance tests for PaintPlan Basketball's critical user flows.

## 1. Focus on Critical User Flows
Prioritize flows whose breakage directly impacts coaches and athletes:
- **App startup & data loading:** `index.html` loads all 5 `data/*.json` files cleanly, hides `#pp-data-status`, and renders drill cards + SVG diagrams with zero console errors.
- **Authentication & account modal:** Opening `#modal-account`, required 3 legal consent checkboxes, Sign In / Sign Up form validation & submission, Magic Link submission, OAuth trigger guard, and Sign Out.
- **Core library interactions:** Coach ↔ Solo mode switch, tab switching (`drills`, `games`, `athletic`, `lab`, `plans`, `curriculum`, `solo`), age/category filters, search input, TR ↔ EN language toggle.
- **Daily drill / solo routine strip:** Visible below header, reflects active mode and age filter, `İncele` opens `#modal-drill`, `Sahada Başlat` opens `#modal-live`, `×` dismisses for today (persisted in `localStorage`).
- **Practice Lab & plan saving:** Adding/removing a drill, saving a plan, verifying it appears in `Programlarım`, and opening Live Court Timer (`#modal-live`).
- **PWA / offline (when testing PWA):** `manifest.json` valid, `sw.js` registered/active, cached shell reloads offline.

## 2. Use Resilient Selectors (Never Utility CSS Classes)
Prefer selectors in this strict priority order:
1. **Accessible roles & names:** `getByRole('button', { name: ... })`, `getByRole('dialog')`, `getByRole('checkbox', { name: ... })`.
2. **Form labels & placeholders:** `getByLabel(...)`, `getByPlaceholder(...)`.
3. **Explicit `data-testid` or stable semantic `id`:** Add `data-testid="..."` when an element lacks a unique accessible name (e.g., `#daily-pick-bar`, `#modal-drill`, `#modal-live`).
4. **Never** select by Tailwind utility classes (`.bg-orange-500`, `.px-3`, `.flex`), visual styles, or brittle deep DOM paths (`div > div:nth-child(3) > button`).

## 3. Use Condition-Based Waits (Never Fixed `sleep`)
- **Never** use arbitrary fixed timeouts (`waitForTimeout`, `sleep`, `setTimeout`) to wait for UI or network readiness.
- Always wait on an explicit, observable condition:
  - Element visibility/state (e.g., `#pp-data-status` hidden, `#modal-drill` visible, button enabled).
  - Network response (`waitForResponse` for `data/drills.json` returning `200`).
  - Specific text/attribute update (e.g., `data-mode="solo"`, updated count, `aria-pressed="true"`).
- Isolate test state between runs by clearing `localStorage` / `sessionStorage` and using a fresh browser context (avoid real production accounts when testing auth; mock or use dedicated test credentials).

## 4. Verify Both Desktop and Mobile Viewports
Run critical UI tests across **both**:
- **Desktop:** `1440×900` (or `1280×800`)
- **Mobile:** `375×812`

Assert on both viewports:
- Zero console errors and zero uncaught page errors.
- No unintended horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
- Critical buttons/forms remain visible, reachable, and functional without clipping.
