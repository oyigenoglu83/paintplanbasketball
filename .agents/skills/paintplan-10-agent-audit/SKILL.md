---
name: paintplan-10-agent-audit
description: >-
  Runs PaintPlan Basketball's 1 Master Agent + 10 Specialist Subagents
  court-first audit against the modular project layout (index.html, data/*.json,
  PWA, Supabase, SEO). Use this skill whenever auditing the app for bugs,
  offline resilience, mobile ergonomics, accessibility, security, or performance.
---

# PaintPlan 10-Agent Court-First Audit

Never read `index.html` or large `data/*.json` files end-to-end or dump raw contents to chat. Always start with the compact scan script below, inspect only targeted line ranges for suspicious hits, and report **only proven, evidence-backed findings** with exact file/line links.

## 1. Current Modular Project File Map
`paintplan_basketball_MASTER.html` is retired. Audit against these active files:

- **Main app:** `index.html` *(if a legacy space-named `index .html` exists, do **not** scan it—only flag it as a leftover/duplicate to remove)*
- **Data files:** `data/drills.json`, `data/diagrams.json`, `data/games.json`, `data/athletic_workouts.json`, `data/solo_drills.json`
- **PWA & Offline:** `sw.js`, `manifest.json`, `icon-192.png`, `icon-512.png`, `icon.svg`
- **Database & Security:** `supabase-config.js`, `supabase/schema.sql`
- **SEO:** `robots.txt`, `sitemap.xml`

## 2. Step 1 — Run the Compact Scan Script
Run this Python script from the project root first (if Python is unavailable on Windows, run an equivalent PowerShell script that outputs the same JSON schema without printing raw files):

```python
import re, json
from pathlib import Path

root = Path(".")
index_path = root / "index.html"
html = index_path.read_text(encoding="utf-8") if index_path.exists() else ""
lines = html.splitlines()

def hits(pattern, limit=8):
    rx = re.compile(pattern, re.I)
    return [i + 1 for i, l in enumerate(lines) if rx.search(l)][:limit]

data_stats = {}
for name in ["drills.json", "diagrams.json", "games.json", "athletic_workouts.json", "solo_drills.json"]:
    p = root / "data" / name
    if p.exists():
        try:
            obj = json.loads(p.read_text(encoding="utf-8"))
            data_stats[name] = {"kb": round(p.stat().st_size / 1024, 1), "count": len(obj) if isinstance(obj, (list, dict)) else 1}
        except Exception as e:
            data_stats[name] = {"error": str(e)}

report = {
    "meta": {
        "index_lines": len(lines),
        "index_kb": round(len(html.encode()) / 1024, 1),
        "duplicate_space_index_exists": (root / "index .html").exists(),
        "sw_exists": (root / "sw.js").exists(),
        "supabase_schema_exists": (root / "supabase" / "schema.sql").exists()
    },
    "data_files": data_stats,
    "A1_live_timer": {"intervals": hits(r"setInterval|requestAnimationFrame|wakeLock"), "clock_ids": hits(r"live-clock|live-runner|live-timer")},
    "A2_practice_lab": {"builder_hooks": hits(r"lab-total-minutes|practice-lab|dragstart|sortable|preset")},
    "A3_A4_A5_A6_fetches": {"data_fetches": hits(r"data/(?:drills|diagrams|games|athletic_workouts|solo_drills)\.json")},
    "A7_reports_print": {"print_export": hits(r"print-only|window\.print|@media\s+print|localStorage")},
    "A8_mobile_ergo": {"small_targets_suspect": hits(r"\b(?:h-7|h-8|w-7|w-8|p-1\b|text-\[10px\]|text-\[11px\])"), "backdrop_filter": hits(r"backdrop-filter")},
    "A9_a11y_i18n_legal": {
        "missing_aria_buttons_approx": len(re.findall(r"<button(?![^>]*aria-label)[^>]*>\s*<i\b", html, re.I)),
        "i18n_blocks": hits(r"\bI18N\b|setLang|toggleLang"),
        "legal_links": hits(r"kvkk|liability|sorumluluk|privacy|terms")
    },
    "A10_perf_sec_resilience": {
        "innerHTML_count": len(re.findall(r"\.innerHTML\s*=", html)),
        "try_catch_count": len(re.findall(r"\btry\s*\{", html)),
        "external_urls": list(set(re.findall(r'https?://[^"\'\s<>]+', html)))[:15]
    }
}
print(json.dumps(report, ensure_ascii=False, indent=2))
```

## 3. Step 2 — Targeted Inspection & 10 Specialist Agents
Inspect **only** the narrow line slices flagged by the scan (plus quick checks on `sw.js`, `manifest.json`, `supabase-config.js`, `supabase/schema.sql`, `robots.txt`, and `sitemap.xml`). Deduplicate all findings under **1 Master Agent (Saha Koordinatörü)** and group them by **P0 (Critical) / P1 (High) / P2 (Medium)** across the 10 specialists:

1. **A1 — Canlı Saha Kronometresi:** timer accuracy/drift, `wakeLock` re-acquisition on `visibilitychange`, `AudioContext` reuse, whistle/vibrate, court flip (`rotate(180deg)`).
2. **A2 — Antrenman Atölyesi & Plan Kurucu:** duration totals, touch-safe reordering, templates/presets, save/update flow, `localStorage` quota handling.
3. **A3 — Dril Kütüphanesi & Saha Diyagramı:** `data/drills.json` & `data/diagrams.json` validity/linking, pagination, SVG `viewBox` rendering.
4. **A4 — Oyun Atölyesi & Spor Okulu:** `data/games.json` validity, age/focus filters, diagram rendering.
5. **A5 — Atletik Performans & Sakatlık Önleme:** `data/athletic_workouts.json` validity, `ATHLETIC_DIAGRAMS` linking, pillar filters.
6. **A6 — Bireysel & Veli Rehberi:** `data/solo_drills.json`, `SOLO_ROUTINES`, `parentCheck`, WhatsApp `wa.me` sharing (`encodeURIComponent`, `noopener,noreferrer`).
7. **A7 — Program, Sporcu & Performans Rapor:** `@media print` / `window.print`, `.print-only`, JSON export/import deduplication & cache invalidation.
8. **A8 — Mobil Ergonomi & Dokunma Hedefi:** `44×44px` minimum targets, `375px` / `768px` / `1440px` zero overflow, `backdrop-filter` GPU/battery cost on mobile, `safe-area-inset-bottom`.
9. **A9 — Erişilebilirlik, Dil & Yasal Uyum:** `aria-label` on icon buttons, `html[lang]` sync, TR/EN `I18N` coverage, WCAG 2.2 AA contrast & focus rings, KVKK/Terms/Waiver consent gates.
10. **A10 — Performans, Güvenlik & Hata Dayanımı:** `escHTML()` on `innerHTML`, zero inline `onclick`, zero secret keys (`sb_secret_`, `service_role`) in client files, Supabase RLS & triggers, `sw.js` cache versioning & precached assets (never caching `*.supabase.co`), CDN/SRI resilience, `robots.txt` / `sitemap.xml`, and legacy `index .html` leftover check.

## 4. Step 3 — Verification Rule
Never report any fix as "done" without running verification checks after the final edit (e.g., JSON validity, secret scan, preview server HTTP 200, zero console errors) and summarizing exact observed results.
