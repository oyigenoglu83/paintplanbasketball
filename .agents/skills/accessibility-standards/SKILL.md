---
name: accessibility-standards
description: >-
  Enforces WCAG 2.2 AA accessibility standards across UI markup, styling, and
  interactions. Use this skill whenever creating or modifying HTML structure,
  buttons, forms, modals, navigation, colors, or interactive components in this
  project.
---

# Accessibility Standards (WCAG 2.2 AA)

Ensure every screen, modal, form, and interactive control in PaintPlan Basketball is usable by keyboard, screen reader, and low-vision users.

## 1. Semantic HTML & Landmarks
- Use native semantic elements instead of clickable `<div>` or `<span>` wrappers: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<button type="button|submit">`, `<a href>`, `<details>` / `<summary>`, `<ul>` / `<li>`.
- Maintain a logical heading hierarchy (`<h1>` → `<h2>` → `<h3>`) without skipping levels just for styling.
- Keep `lang` on `<html>` synced with `state.lang` (`tr` / `en`), and mark inline foreign-language phrases with `lang="..."` when needed.
- Always declare explicit `type="button"` on non-submit buttons so they never trigger accidental form submissions.

## 2. Clear Labels & ARIA Semantics
- Pair every form control (`<input>`, `<select>`, `<textarea>`) with a visible `<label for="...">` (or a clear `aria-label` / `aria-labelledby` when a compact layout omits a visible label).
- Give every icon-only or ambiguous button (e.g., `×` close, filter, account, PRO, audio) a clear, localized `aria-label` (and matching `title` when helpful) in both TR and EN.
- Hide purely decorative icons and court background SVGs from assistive tech with `aria-hidden="true"`. Give meaningful informational SVGs or images concise `alt` text or `role="img" aria-label="..."`.
- Reflect dynamic states accurately: `aria-pressed` on toggle buttons (Coach/Solo, filter chips), `aria-expanded` + `aria-controls` on expandable panels, `aria-current="page"` on active nav tabs, and `role="status" aria-live="polite"` on dynamic status/toast banners.
- Use `role="dialog" aria-modal="true" aria-labelledby="..."` for modals, and never expose hidden elements (`hidden` attribute or `display: none`).

## 3. High Color Contrast (WCAG 2.2 AA)
- **Normal text (< 18pt / < 14pt bold):** at least **4.5:1** contrast against its background.
- **Large text (≥ 18pt or ≥ 14pt bold) & UI components / focus rings / icons:** at least **3:1** contrast.
- Never rely on color alone to convey state, errors, or mode—pair color with text labels, icons, or `aria-*` state (e.g., Coach vs. Solo labels, error message text alongside red borders).
- Check light-on-accent combinations carefully (e.g., prefer darker orange `bg-orange-700` or dark text `text-slate-950` on `bg-orange-500` rather than white text on pale orange).

## 4. Seamless Keyboard Navigation & Visible Focus
- Every interactive feature must be reachable and operable using only the keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, and arrow keys where appropriate).
- Preserve a natural, predictable DOM tab order—avoid positive `tabindex` values (`tabindex="1+"`).
- Keep a clearly visible, unobstructed focus indicator on **every** focusable element (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500` in Coach mode, `focus-visible:ring-teal-500` in Solo mode, with `focus-visible:ring-offset-1` when needed for contrast). Ensure sticky headers (`<header>`) or bottom navs do not hide focused elements (`scroll-margin-top` / `scroll-padding-top`).
- Reuse `openDialogWithFocus()` and `closeDialogAndRestoreFocus()` when opening/closing modals, keep focus inside open dialogs, and allow closing with `Escape`.
- Ensure motion respects user preferences (`prefers-reduced-motion: reduce`) and avoids distracting auto-play animations.
