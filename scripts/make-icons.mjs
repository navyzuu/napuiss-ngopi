// Membuat ikon PNG untuk PWA dari public/icon.svg (dijalankan sekali: npm run icons).
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const svg = readFileSync('public/icon.svg');
const out = [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]];
for (const [name, size] of out) {
  await sharp(svg, { density: 384 }).resize(size, size).png().toFile(`public/icons/${name}`);
}
// Versi maskable: isi ikon diperkecil agar aman dari pemotongan bentuk lingkaran di Android.
const inner = await sharp(svg, { density: 384 }).resize(360, 360).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#22150e' } })
  .composite([{ input: inner, gravity: 'centre' }]).png().toFile('public/icons/maskable-512.png');
console.log('ikon dibuat');
