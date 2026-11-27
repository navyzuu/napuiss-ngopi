#!/usr/bin/env bash
# Build di laptop, kirim dist/ ke server dalam potongan kecil, lalu muat ulang container.
# Dibuat untuk server yang unduhannya lambat dan tunnel yang memutus unggahan besar.
#   DEPLOY_HOST=napuiss@ssh.napuiss.my.id ./scripts/deploy.sh
set -euo pipefail

HOST="${DEPLOY_HOST:?isi DEPLOY_HOST, misal user@host}"
DIR="${DEPLOY_DIR:-napuiss-ngopi}"
CHUNK=20000
SSH=(ssh -o BatchMode=yes -o ServerAliveInterval=10 -o ConnectTimeout=25)

cd "$(dirname "$0")/.."
npm test --silent
npm run build --silent

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
tar --force-local -czf "$work/pkg.tgz" dist deploy docker-compose.static.yml
sum="$(sha256sum "$work/pkg.tgz" | tr -d '\' | cut -d' ' -f1)"
split -b "$CHUNK" -d "$work/pkg.tgz" "$work/part."

"${SSH[@]}" "$HOST" 'rm -rf /tmp/ngopi-parts && mkdir -p /tmp/ngopi-parts'
for f in "$work"/part.*; do
  name="$(basename "$f")"
  for try in 1 2 3 4 5; do
    if "${SSH[@]}" "$HOST" "cat > /tmp/ngopi-parts/$name" < "$f"; then echo "ok $name"; continue 2; fi
    echo "ulang $name ($try)"; sleep 3
  done
  echo "gagal mengirim $name" >&2; exit 1
done

read -r -d '' remote <<'REMOTE' || true
set -euo pipefail
sum="$1"; dir="$HOME/$2"
# Tunnel kadang memutus sesi di tengah jalan; kalau sudah diterapkan, tahap ini aman diulang.
[ -d /tmp/ngopi-parts ] || { echo "sudah diterapkan sebelumnya"; exit 0; }
cat /tmp/ngopi-parts/part.* > /tmp/ngopi.tgz
got="$(sha256sum /tmp/ngopi.tgz | cut -d' ' -f1)"
[ "$got" = "$sum" ] || { echo "checksum beda: $got" >&2; exit 1; }
mkdir -p "$dir"
tar -xzf /tmp/ngopi.tgz -C "$dir"
rm -rf /tmp/ngopi-parts /tmp/ngopi.tgz
cd "$dir"
# Uji konfigurasi di container sekali pakai SEBELUM mengganti yang sedang berjalan.
docker run --rm -v "$PWD/deploy/nginx.conf:/etc/nginx/conf.d/default.conf:ro" -v "$PWD/dist:/usr/share/nginx/html:ro" nginx:alpine nginx -t
# Buat ulang container: bind mount menunjuk ke inode, jadi berkas yang diganti tar
# tidak terlihat oleh container lama (itulah yang membuat situs 500 saat uji pertama).
docker compose -f docker-compose.static.yml up -d --force-recreate
sleep 2
curl -fsS -o /dev/null -w 'server: http=%{http_code}\n' http://127.0.0.1:5161/
REMOTE

for try in 1 2 3 4; do
  if printf '%s\n' "$remote" | "${SSH[@]}" "$HOST" bash -s -- "$sum" "$DIR"; then
    echo "selesai"; exit 0
  fi
  echo "tahap akhir terputus, ulang ($try)"; sleep 5
done
echo "gagal menerapkan di server" >&2; exit 1
