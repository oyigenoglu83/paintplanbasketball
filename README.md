# PaintPlan Basketball

6–16 yaş altyapı basketbol antrenörleri, sporcular ve veliler için **çevrimdışı öncelikli (PWA)**, çift dilli (**TR / EN**), LTAD uyumlu antrenman planlama ve bireysel gelişim platformu.

## Doğrulanmış SSOT Envanteri (`ecosystem/SSOT.json`)
- **1.168 Antrenör Çalışması:** `772` Dril (`data/drills.json`) + `120` Oyun (`data/games.json`) + `276` Atletik Performans (`data/athletic_workouts.json`)
- **100 Bireysel / Solo Çalışma** (`data/solo_drills.json`) + `9` hazır solo rutin
- **37 Hazır Antrenman Şablonu**
- **892 Saha Diyagramı** (`data/diagrams.json`)

## Komutlar (Node.js + Vite + TypeScript)
```powershell
npm run dev        # Yerel Vite geliştirme sunucusu (port 4173)
npm run typecheck  # Katı TypeScript tip kontrolü (tsc --noEmit)
npm test           # 22 otomatik test (SSOT, PWA, güvenlik/RLS, KVKK, LTAD, TS birim testleri)
npm run build      # typecheck + vendor + Tailwind CSS + Vite prodüksiyon derlemesi (dist/)
npm run preview    # Derlenen dist/ önizlemesi
```

## Proje Yapısı
- `index.html`, `sw.js`, `manifest.json` — Ana PWA uygulaması ve çevrimdışı önbellek (`paintplan-v7`)
- `data/*.json` — Modüler basketbol veri tabanı
- `src/` — Çekirdek TypeScript tipleri, veri yükleyici, saf yardımcılar ve Tailwind CSS kaynağı
- `tests/` — Otomatik SSOT, PWA, güvenlik, KVKK, LTAD ve birim testleri
- `supabase/` — RLS korumalı şema (`schema.sql`), canlı doğrulama rehberi (`DEPLOY_AND_VERIFY.md`) ve Stripe Edge Function iskeletleri (`functions/`)
- `ecosystem/` — V4 protokolü (`V4_PROTOCOL.md`), SSOT (`SSOT.json`), Faz 4 denetim raporu (`FAZ4_AUDIT_REPORT.md`) ve devir özeti (`HANDOFF_V4.md`)
- `marketing/` — 12-nokta denetimli TR/EN lansman kiti (`LAUNCH_KIT_TR_EN.md`)
