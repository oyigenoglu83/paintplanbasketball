# Vite + TypeScript + Tailwind CLI Geçiş Planı (`T-001`)

> **Durum:** `BUILD_VERIFIED_WAVE_2_IN_PROGRESS` (`BLK-001` çözüldü)
> Node.js v26.15.1 + npm 11.21.3 ile `npm run typecheck`, `npm run build:css` (`vendor/tailwind.min.css`), `npm run build:vendor` (`vendor/lucide.min.js`) ve `vite build` (`dist/index.html`) doğrulandı. Dalga 2 kapsamında `src/` altına tipli çekirdek modüller (`src/types/paintplan.ts`, `src/data/loader.ts`, `src/utils/formatters.ts`) ve otomatik testler (`tests/`) eklenmektedir.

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
