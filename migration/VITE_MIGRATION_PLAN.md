# Vite + TypeScript + Tailwind CLI Geçiş Planı (`T-001`)

> **Durum:** `PREPPED_BLOCKED_BY_NODE` (`BLK-001`)
> Bu Windows makinede **Node.js / npm / pnpm** yüklü olmadığı için Vite derlemesi şu an çalıştırılamıyor. Çalışan canlı statik sürümü (`index.html`) bozmamak için iskelet dosyaları **`migration/vite-scaffold/`** altında hazırlandı; kök dizine dokunulmadı.

## Ön Koşul (1 Kez Kurulum)
1. [Node.js LTS](https://nodejs.org/) sürümünü kurun (v20+ veya v22+).
2. Yeni bir terminalde doğrulayın:
   ```powershell
   node -v
   npm -v
   ```

## Geçiş Adımları (Node.js Kurulduktan Sonra)
1. `migration/vite-scaffold/package.json` ve `tailwind.config.js` dosyalarını proje köküne kopyalayın.
2. Bağımlılıkları kurun:
   ```powershell
   npm install
   ```
3. `src/styles/main.css` içindeki Tailwind direktiflerini (`@tailwind base; @tailwind components; @tailwind utilities;`) `index.html`'deki `:root` token'larıyla birleştirip yerel derlenmiş CSS üretin (`cdn.tailwindcss.com` Play CDN bağımlılığını kaldırır ve P0 #1 bulgusunu tamamen kapatır).
4. `index.html` içindeki satır içi `<script>` bloklarını kademeli olarak `src/main.ts` altına taşıyın:
   - `src/data/loader.ts` (`public/data/*.json` yükleyici)
   - `src/state/store.ts` (`state`, `localStorage`, `persistState`)
   - `src/services/supabase.ts` (`Auth`, `coach_plans`, `coach_workspace`, `drill_ratings`, `drill_reports`)
   - `src/components/courtSvg.ts`, `src/components/dailyBanner.ts`, `src/components/ratings.ts`, `src/components/monitoring.ts`
5. `data/*.json`, `manifest.json`, `sw.js`, `icon-*.png`, `icon.svg`, `robots.txt`, `sitemap.xml` dosyalarını `public/` altına alın (Vite bunları `dist/` köküne kopyalar).
6. Geliştirme ve prodüksiyon derlemesi:
   ```powershell
   npm run dev
   npm run build
   npm run preview
   ```
