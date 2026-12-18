---
name: systematic-debugging
description: >-
  Enforces a disciplined four-step debugging workflow for bugs, build failures,
  and unexpected behavior. Use this skill whenever the user reports an error,
  broken build, console warning/exception, layout glitch, failed request, or
  unexpected runtime behavior.
---

# Systematic Debugging Workflow

Whenever investigating a bug, build failure, or unexpected behavior, follow these four steps strictly in order. Do **not** skip straight to editing code based on guesses.

## 1. Prove the Root Cause First (No Guessing)
- Reproduce or inspect the exact failure before forming conclusions.
- Gather concrete evidence:
  - Exact error message, stack trace, or HTTP status code (e.g., browser console, DevTools Network tab, command output).
  - Exact file path and line numbers where the failure originates.
  - Current runtime state (e.g., `state` values, `localStorage`, JSON payload shape, active mode/filter/language).
- If a hypothesis is not yet backed by evidence, run a targeted read-only check to confirm or disprove it before proposing a fix.

## 2. Isolate the Issue
- Narrow the failure down to the smallest reproducible unit: a single function, CSS rule, selector, state transition, event handler, SQL/RLS policy, or network request.
- Eliminate confounding factors common in this project:
  - **Stale PWA cache:** check whether `sw.js` is serving a cached copy of an asset.
  - **Local vs. cloud state:** distinguish `localStorage` data from Supabase (`profiles`, `coach_plans`, `coach_workspace`) or unconfigured `supabase-config.js`.
  - **Async data timing:** confirm the 5 `data/*.json` files finished loading before the failing code ran.
  - **Responsive/CSS specificity:** confirm whether a Tailwind responsive utility overrides `.hidden` (or `[hidden]`).

## 3. Make the Minimal Fix
- Change **only** the code required to fix the proven root cause.
- Avoid speculative patches, silent `try/catch` swallowing that hides the bug, broad refactors, or unrelated style/cleanup edits in the same change.
- If multiple root causes exist, state them separately and fix each with the smallest targeted edit.

## 4. Verify & Report Regressions
- Re-run the exact reproduction to confirm the original issue is resolved.
- Check closely related flows to ensure nothing else broke (for example: console errors = 0, affected UI at `375px` / `768px` / `1440px`, Coach/Solo mode, TR/EN copy, or auth/sync behavior).
- Report the result concisely in four parts:
  1. **Root cause** (with evidence and file/line link).
  2. **Isolation** (what scope was affected and what was ruled out).
  3. **Minimal change** (exact edit made and why).
  4. **Verification** (exact checks run and any remaining gaps if something could not be executed).
