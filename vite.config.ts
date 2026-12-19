import { defineConfig, type Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

function copyPaintPlanStaticAssets(): Plugin {
  return {
    name: 'copy-paintplan-static-assets',
    closeBundle() {
      const root = process.cwd();
      const dist = path.resolve(root, 'dist');
      fs.mkdirSync(dist, { recursive: true });

      const files = [
        'manifest.json',
        'sw.js',
        'supabase-config.js',
        'icon.svg',
        'icon-192.png',
        'icon-512.png',
        'robots.txt',
        'sitemap.xml',
        'privacy.html',
      ];
      for (const file of files) {
        const src = path.join(root, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(dist, file));
        }
      }

      for (const dir of ['data', 'vendor']) {
        const dirSrc = path.join(root, dir);
        const dirDst = path.join(dist, dir);
        if (fs.existsSync(dirSrc)) {
          fs.cpSync(dirSrc, dirDst, { recursive: true });
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(process.cwd(), 'index.html'),
    },
  },
  plugins: [copyPaintPlanStaticAssets()],
});
