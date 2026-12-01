<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-banner-dark.svg"><img src="docs/readme-banner-light.svg" width="100%" alt="napuiss-ngopi: kalkulator takaran dan timer seduh V60"></picture></p>

Kalkulator takaran dan timer seduh V60 untuk es kopi hitam, es kopi susu gula aren, dan menu lain.
PWA: bisa dibuka di browser dan dipasang ke layar utama HP, jalan offline.

**Teknologi:** TypeScript, Preact, Vite. Hasil build sekitar 15 KB JS + 2,7 KB CSS (gzip) + font 44 KB. Tanpa backend.

## Jalankan

```bash
npm install
npm run dev        # pengembangan
npm test           # tes logika resep dan timer
npm run build      # hasil di dist/
npm run preview    # coba hasil build
```

## Deploy (server sendiri)

```bash
docker compose up -d --build     # melayani di 127.0.0.1:5161
```

Kalau server sulit mengunduh paket (npm lambat), build di laptop lalu layani hasilnya saja:

```bash
npm run build
# kirim dist/ dan deploy/ ke server, lalu di server:
docker compose -f docker-compose.static.yml up -d
```

Arahkan reverse proxy atau tunnel ke `127.0.0.1:5161` untuk `ngopi.napuiss.my.id`.
Berkas statis di `dist/` juga bisa dilayani langsung oleh nginx/Caddy; `deploy/nginx.conf` berisi pengaturan cache dan header yang dipakai.

## Fitur

- **Racik:** pilih menu, campuran biji, rasio, dan metode tuang.
- **Target:** isi ukuran gelas (ml), dapat kopi yang dibutuhkan, rasio, metode, dan menu yang paling pas.
- **Seduh:** timer per langkah dengan target berat di timbangan.
- **Rasa:** panduan memperbaiki rasa dan kalibrasi gilingan.

## Cara kerja takaran

- `src/lib/menus.ts`: menu dan angka per gram kopi. Tambah menu baru di sini.
- `src/lib/methods.ts`: metode tuang. Waktu dan target gram dihitung dari dosis dan air.
- `src/lib/recipe.ts`: rumus (isi gelas = dosis x (rasio - 2 + bahan tambahan + es), jadi target ml bisa dibalik ke dosis; suhu dari campuran biji, langkah gilingan, pembagian giling karena penampung grinder 19 g).

Semua angka adalah titik awal. Sesuaikan dengan lidah Anda lewat tab Rasa.

## Lisensi

MIT. Lihat [LICENSE](LICENSE).
