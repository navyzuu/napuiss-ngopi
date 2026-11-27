import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Menyisipkan daftar berkas hasil build ke service worker agar app langsung jalan offline.
function swPrecache(): Plugin {
  return {
    name: 'sw-precache',
    apply: 'build',
    generateBundle: { order: 'post', handler(_, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const urls = ['/', '/manifest.webmanifest', '/icon.svg', '/fonts/bricolage.woff2',
        '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png', ...files.map((f) => '/' + f)];
      const version = createHash('sha1').update(urls.join('|')).digest('hex').slice(0, 10);
      const src = readFileSync('src/sw.template.js', 'utf8')
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify([...new Set(urls)]));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
    } },
  };
}

export default defineConfig({
  plugins: [preact(), swPrecache()],
  build: { target: 'es2020', cssCodeSplit: false, sourcemap: false },
  test: { environment: 'node' },
});
