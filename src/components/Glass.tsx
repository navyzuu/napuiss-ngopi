import type { Recipe } from '../lib/recipe';

// Gelas penampang: tinggi tiap lapisan sebanding dengan gram bahannya,
// jadi perubahan takaran langsung terlihat sebagai perubahan lapisan.
const TONE: Record<string, string> = {
  aren: 'var(--aren-layer)',
  susu: 'var(--susu-layer)',
  tonic: 'var(--tonic-layer)',
  kopi: 'var(--kopi-layer)',
};

export const SWATCH = TONE;
const ORDER: Record<string, number> = { aren: 0, tonic: 1, susu: 2 };

const TOP = 14;
const BOTTOM = 226;
const H = BOTTOM - TOP;

// Posisi es batu (tetap, supaya tidak berkedip tiap hitung ulang).
const CUBES: Array<[number, number, number]> = [
  [0.14, 0.1, -12], [0.42, 0.04, 9], [0.68, 0.12, -6],
  [0.08, 0.36, 14], [0.36, 0.3, -9], [0.62, 0.38, 7], [0.82, 0.3, -15],
  [0.2, 0.62, 5], [0.5, 0.58, -11], [0.76, 0.64, 10],
];

export function Glass({ recipe }: { recipe: Recipe }) {
  const iced = recipe.menu.serve === 'iced';
  const layers: Array<{ tone: string; g: number }> = [
    // Sirup paling bawah, lalu susu; kopi dituang terakhir di atas.
    ...[...recipe.addIns].sort((a, b) => ORDER[a.tone] - ORDER[b.tone]).map((a) => ({ tone: a.tone, g: a.grams })),
    { tone: 'kopi', g: recipe.coffeeYield + (iced ? recipe.glassIce * 0.5 : 0) },
  ];
  const total = layers.reduce((s, l) => s + l.g, 0) + (iced ? recipe.glassIce * 0.5 : 0);
  const fill = iced ? 0.93 : 0.82;
  let y = BOTTOM;
  const rects = layers.map((l, i) => {
    const h = (l.g / total) * H * fill;
    y -= h;
    return { ...l, y, h, i };
  });
  const top = y;
  const coffee = rects[rects.length - 1];
  const cubeCount = Math.min(CUBES.length, Math.max(3, Math.round(recipe.glassIce / 14)));
  const cubeZoneTop = Math.max(TOP + 2, top - (H * (recipe.glassIce * 0.5)) / total - 4);
  const cubeZoneH = coffee.y + coffee.h - cubeZoneTop - 8;

  return (
    <svg class="glass" viewBox="0 0 160 240" role="img" aria-label={`Isi gelas: ${recipe.liquid} gram cairan${iced ? ` dan ${recipe.glassIce} gram es batu` : ''}`}>
      <defs>
        <clipPath id="gl"><path d="M22 14 H138 L128 218 Q127.500 226 119 226 H41 Q32.500 226 32 218 Z" /></clipPath>
      </defs>
      <g clip-path="url(#gl)">
        <rect x="0" y={TOP} width="160" height={H} fill="var(--glass-air)" />
        {rects.map((r) => (
          <rect key={r.i} x="0" y={r.y} width="160" height={r.h + 0.5} fill={TONE[r.tone]} style="transition: y .45s cubic-bezier(.3,.7,.2,1), height .45s cubic-bezier(.3,.7,.2,1)" />
        ))}
        {iced && cubeZoneH > 20 && CUBES.slice(0, cubeCount).map(([fx, fy, rot], i) => {
          const s = 25;
          const cx = 30 + fx * 90;
          const cy = cubeZoneTop + fy * cubeZoneH;
          return (
            <rect key={i} x={cx} y={cy} width={s} height={s} rx="5" transform={`rotate(${rot} ${cx + s / 2} ${cy + s / 2})`}
              fill="rgba(255,255,255,.34)" stroke="rgba(255,255,255,.85)" stroke-width="1.2" />
          );
        })}
        <path d="M22 14 H138 L128 218 Q127.500 226 119 226 H41 Q32.500 226 32 218 Z" fill="none" />
      </g>
      <path d="M22 14 H138 L128 218 Q127.500 226 119 226 H41 Q32.500 226 32 218 Z" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M36 28 L41 190" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round" fill="none" />
    </svg>
  );
}
