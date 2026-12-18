---
name: verification-gate
description: >-
  Enforces a strict pre-completion verification gate before reporting any task
  as done or fixed. Use this skill at the end of every coding, configuration,
  data, or bug-fix task before writing the final response to the user.
---

# Verification Gate

Never claim a task is **"done"**, **"fixed"**, or **"working"** until you have run the relevant verification checks **after your final edit** and observed zero errors in their output.

## 1. Run the Relevant Checks
Choose the checks that match the files changed:

- **Build / Lint / Test (when configured):** Run the project's build, lint, typecheck, or unit test commands if present (e.g., `package.json` scripts).
- **JSON & Manifest changes (`data/*.json`, `manifest.json`):** Validate strict UTF-8 JSON parsing (e.g., via PowerShell `ConvertFrom-Json` or `JavaScriptSerializer`) and confirm expected record counts/keys.
- **PWA / Service Worker (`sw.js`, `manifest.json`, icons):** Verify every precached asset path exists on disk and `manifest.json` parses cleanly.
- **Security / Config (`supabase-config.js`, `index.html`, `supabase/schema.sql`):** Verify no secret or `service_role` keys (e.g., `sb_secret_...`) were written into client-side or workspace files.
- **UI / JS / CSS (`index.html`):** Check in a browser against the local preview server (when available) that:
  - Console errors = **0** and there are no failed local network requests.
  - Modified flows behave as expected (e.g., modals, filters, Coach/Solo mode, TR/EN copy).
  - No horizontal overflow occurs at `375px`, `768px`, and `1440px`.

## 2. Zero-Error Rule
- Re-run verification **after** any follow-up edit—do not rely on results from before the last change.
- If a command exits non-zero, reports errors, or fails a check, fix the issue first or report the exact failure honestly. Do **not** claim success.
- If a check cannot be executed in the current environment (e.g., missing runtime or browser window unavailable), explicitly state **what was not verified** and **why**—never imply it passed.

## 3. Concise Report in the Final Reply
Before concluding, always include a brief verification summary listing:
- Each check/command actually run (or skipped, with reason).
- The exact observed result (e.g., exit code `0`, `0` console errors, HTTP `200`, valid JSON counts).
