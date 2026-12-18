---
trigger: always_on
description: Always-on frontend UI and responsive design rules for PaintPlan Basketball.
---

# Frontend UI Rules (Always On)

When designing, creating, or editing any screen, page, modal, banner, or UI component in this project, always enforce:

1. **Mobile-first:** Write base styles for `375px` mobile first, then layer `sm:`, `md:`, `lg:`, `xl:`, `2xl:` up. Keep above-the-fold content focused.
2. **Touch targets ≥ 44×44px:** Every interactive control (buttons, links, tabs, chips, `<summary>`, inputs) must be at least `44×44px` (`min-h-[44px] min-w-[44px]`) with spacing (`gap-1.5`+) and clear `focus-visible:ring-2` focus indicators (unless the user explicitly requests a compact exception).
3. **Clear visual hierarchy & minimal clutter:** One clear primary action per section; keep secondary actions subdued; avoid redundant badges, borders, or decorative bloat.
4. **Consistent tokens:** Reuse PaintPlan's `:root` tokens from `index.html` (`--pp-bg`, `--pp-surface*`, `--pp-ink*`, `--pp-accent*`, `--pp-border*`, `--pp-radius-*`, `--pp-shadow-*`, `--pp-ring`), Tailwind's 4px spacing scale, and Coach (orange) / Solo (teal) palettes. Keep user-facing text localized in both `tr` and `en` inside `I18N`.
5. **Zero overflow at `375px`, `768px`, and `1440px`:** Prevent unintended horizontal scrolling (`scrollWidth <= innerWidth`). Use `min-w-0`, `truncate` (with `title`), `max-w-full`, and `flex-wrap`. When toggling visibility alongside responsive display classes (e.g., `md:inline-flex`), also toggle the HTML `hidden` attribute (`el.hidden = true/false`).
6. **Verify:** Check `375px`, `768px`, `1440px`, touch targets, TR/EN copy, Coach/Solo styling, and zero console errors. For the full token list and checklist, follow the `frontend-ui` skill (`.agents/skills/frontend-ui/SKILL.md`).
