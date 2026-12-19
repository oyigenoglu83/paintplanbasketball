# PaintPlan Basketball — V4 Döngüsü `GRACEFUL_DRAIN` Devir Özeti

**Tarih:** 2026-12-19  
**Durum:** V4 Faz 0–6 **TAMAMLANDI** (`[AUDIT_VERDICT] PASS`)

## 1. Tamamlanan Görevler (Dalga 1 + Dalga 2 + Faz 4–6)
- **`T-001`:** Vite 6 + TypeScript + Tailwind CLI derleme hattı doğrulandı (`BLK-001` çözüldü).
- **`T-002`:** Supabase prodüksiyon kurulum & doğrulama rehberi hazırlandı (`supabase/DEPLOY_AND_VERIFY.md`).
- **`T-003`:** PCI-DSS uyumlu Stripe Hosted Checkout + imza doğrulamalı Webhook Edge Function iskeletleri hazırlandı (`supabase/functions/`).
- **`T-004`:** 12-nokta denetimli TR/EN lansman kiti hazırlandı (`marketing/LAUNCH_KIT_TR_EN.md`).
- **`T-005`:** P0/P1/P2 saha denetimi düzeltmeleri tamamlandı (RLS görünüm `security_invoker`, mobil/kronometre/CSV/plan, i18n/a11y, `sw.js` v7).
- **`T-006`:** Çekirdek TypeScript modülleri (`src/types/paintplan.ts`, `src/data/loader.ts`, `src/utils/formatters.ts`) çıkarıldı.
- **`T-007`:** 22 testlik otomatik test paketi (`tests/` + `npm test`) eklendi.
- **`T-008`:** Çift Kilitli QA + KVKK/Hukuk + LTAD + 10-Ajan Denetimi **PASS** (`ecosystem/FAZ4_AUDIT_REPORT.md`, `tests/kvkk-ltad-audit.test.mjs`, `sitemap.xml`).
- **`T-009`:** Dokümantasyon konsolidasyonu (`README.md`, `ecosystem/V4_PROTOCOL.md`, `ecosystem/SSOT.json`, `ecosystem/HANDOFF_V4.md`).

## 2. Manuel Prodüksiyon Kontrol Listesi (Kalan Harici Adımlar)
1. **Supabase Dashboard (`T-002`):**
   - Önceki oturumda paylaşılan `sb_secret_...` anahtarını **Project Settings → API Keys** üzerinden rotate edin.
   - Güncel `supabase/schema.sql` dosyasını SQL Editor'da çalıştırıp 5 tabloda RLS ve 2 görünümde `security_invoker = true` olduğunu doğrulayın.
2. **Stripe Canlı Yayın (`BLK-002`):**
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_ANNUAL`, `APP_BASE_URL` değerlerini yalnızca `supabase secrets set` ile tanımlayın ve `supabase/functions/` fonksiyonlarını deploy edin.

## 3. Sonraki Döngü (V5) Önerilen Öncelikler
1. `index.html` içindeki satır içi `<script>` bloklarının kademeli olarak `src/` ES modüllerine (`store.ts`, `supabase.ts`, `courtSvg.ts`) taşınması.
2. Playwright ile `1440×900` ve `375×812` tarayıcı E2E akış testlerinin eklenmesi (`automated-testing` skill'ine göre).
3. Canlı alan adı (`paintplanbasketball.com`) üzerinde Lighthouse / Core Web Vitals ve offline PWA doğrulaması.
