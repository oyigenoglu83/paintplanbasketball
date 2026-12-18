---
name: skill-court-svg
description: >-
  Guides clean, responsive, watermark-free SVG basketball court diagram
  authoring and rendering in PaintPlan Basketball. Use when editing
  renderCourtSVG, data/diagrams.json, ATHLETIC_DIAGRAMS, court flip logic, or
  step-by-step action animations.
---

# Basketball Court SVG & Notation Standards

Keep all court diagrams crisp, accessible, and legible on mobile (`375px`), desktop (`1440px`), and A4 print.

## 1. Data & Rendering Architecture
- Store drill and game diagrams in `data/diagrams.json` (792 entries), referenced by `diagramId` (or `id`) on items in `data/drills.json` and `data/games.json`—never duplicate diagram blobs inline.
- Store athletic diagrams in `ATHLETIC_DIAGRAMS` inside `index.html` (or a dedicated JSON file if split later).
- Always render with an explicit `viewBox` (no fixed pixel overflow) and responsive sizing (`w-full h-auto max-w-full`).

## 2. Visual & Notation Consistency
- Zero external watermarks or third-party image dependencies.
- Use consistent standard basketball notation:
  - Offense players (`1–5`), defenders (`X1–X5`), coach (`C`), cones, loose balls, zones.
  - Distinct strokes for `run` (cut), `dribble` (zigzag), `pass` (dashed), `screen` (T-bar), and `shot`.
- Keep markers/arrows legible at card thumbnail scale; avoid overlapping labels.

## 3. Court Flip, Accessibility & Performance
- When flipping the court (`.pp-court-flipped svg { transform: rotate(180deg); }`), counter-rotate inner `<text>` labels (`transform-box: fill-box; transform-origin: center; transform: rotate(180deg);`) so numbers stay upright.
- Mark purely decorative background court SVGs with `aria-hidden="true"`.
- Ensure diagrams remain crisp in `@media print` (no dark backgrounds that waste ink or hide lines).
