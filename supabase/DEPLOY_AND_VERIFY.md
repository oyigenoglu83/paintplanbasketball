# Supabase Prodüksiyon Kurulum & Doğrulama Rehberi (`T-002`)

Proje: **PaintPlan Basketball** (`https://noavvqmbqdizjplcfrqy.supabase.co`)
İstemci yapılandırması: `supabase-config.js` *(yalnızca `url` ve `publishableKey` içerir; gizli anahtar içermez).*

---

## 1. Güvenlik Kontrolü (Tek Seferlik)
- [ ] **Project Settings → API Keys** altından daha önce sohbete yapıştırılan `sb_secret_...` anahtarını iptal edip yenileyin (rotate).
- [ ] `supabase-config.js` içinde yalnızca `sb_publishable_...` (veya klasik `anon`) anahtarının bulunduğunu doğrulayın.
- [ ] `Authentication → URL Configuration → Redirect URLs` listesine ekleyin:
  - `http://127.0.0.1:4173/` *(yerel test)*
  - `https://paintplanbasketball.com/` *(canlı alan adı)*

## 2. Veritabanı Şemasını Çalıştırma (`supabase/schema.sql`)
1. **Supabase Dashboard → SQL Editor → New query** açın.
2. `supabase/schema.sql` dosyasının tamamını yapıştırıp **Run** deyin *(tüm `create ... if not exists`, `create or replace`, `drop policy if exists` ifadeleri tekrar çalıştırılabilir / idempotent yapıdadır)*.
3. Beklenen nesneler:
   - **5 tablo (hepsinde RLS aktif):** `profiles`, `coach_plans`, `coach_workspace`, `drill_ratings`, `drill_reports`
   - **2 izleme görünümü:** `v_drill_monitoring_summary`, `v_drill_reports_queue`
   - **9 fonksiyon/trigger/RPC:** `set_updated_at`, `prevent_profile_pro_escalation`, `handle_new_user`, `get_drill_rating_stats`, `submit_drill_rating`, `is_admin_user`, `submit_drill_report`, `get_monitoring_overview`, `update_drill_report_status`

## 3. Yönetici Yetkisi Verme (İzleme Paneli İçin)
Uygulamadan kendi hesabınızla kayıt olup giriş yaptıktan sonra SQL Editor'da çalıştırın:

```sql
update public.profiles
set is_admin = true
where email = 'EPOSTA_ADRESINIZ';
```

## 4. Doğrulama Sorguları (SQL Editor)
```sql
-- 1) Tüm tablolarda RLS açık mı?
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('profiles', 'coach_plans', 'coach_workspace', 'drill_ratings', 'drill_reports')
order by tablename;

-- 2) Oylama ve rapor özeti görünümü
select * from public.v_drill_monitoring_summary limit 20;

-- 3) Açık rapor kuyruğu
select * from public.v_drill_reports_queue limit 20;
```

## 5. Tarayıcı Canlı Doğrulama Adımları
1. `http://127.0.0.1:4173/` üzerinde **`Ctrl+Shift+R`** yapın (`sw.js` → `paintplan-v4`).
2. Sağ üst **Antrenör Hesabı** penceresinde **`☁️ Bulut Aktif`** rozetini doğrulayın.
3. **F12 → Network** açıkken bir dril kartında 1–5 yıldıza basın → `POST .../rpc/submit_drill_rating` **`200`** dönmeli.
4. **🚩 Hatalı Drill Bildir** gönderin → `POST .../rpc/submit_drill_report` **`200`** dönmeli.
5. Yönetici hesabıyla **Antrenör Hesabı → 📊 Oylama & Rapor İzleme Paneli**'ni açın → **`Yönetici (Canlı)`** rozeti ve rapor listesi görünmeli.
