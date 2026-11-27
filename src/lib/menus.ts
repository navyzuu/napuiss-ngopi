// Menu bawaan. Semua angka per gram kopi, jadi otomatis ikut skala kalau dosis diubah.

export interface AddIn {
  name: string;
  /** Gram bahan per 1 g kopi. */
  perG: number;
  /** Ikut pengaturan manis. */
  sweet?: boolean;
  /** Warna lapisan di gelas. */
  tone: 'susu' | 'aren' | 'tonic';
}

export interface Menu {
  id: string;
  name: string;
  tagline: string;
  serve: 'iced' | 'hot';
  /** Air total per 1 g kopi (air panas + es yang ditaruh di server). */
  ratio: number;
  /** Bagian dari air total yang berupa es di server (flash brew). */
  iceShare: number;
  dose: number;
  robustaPct: number;
  methodId: string;
  /** Penyesuaian gilingan khusus menu ini (langkah dari medium). */
  grindOffset: number;
  /** Gram es batu di gelas per 1 g kopi. */
  glassIcePerG: number;
  addIns: AddIn[];
  prep: string;
}

export const MENUS: Menu[] = [
  {
    id: 'hitam',
    name: 'Es kopi hitam',
    tagline: 'Flash brew. Diseduh panas di atas es, jadi tidak encer.',
    serve: 'iced',
    ratio: 15,
    iceShare: 0.4,
    dose: 15,
    robustaPct: 70,
    methodId: 'tiga',
    grindOffset: -1,
    glassIcePerG: 4,
    addIns: [],
    prep: 'Taruh es batu di server sebelum menyeduh. Es di gelas pakai es baru supaya rasanya tetap utuh.',
  },
  {
    id: 'aren',
    name: 'Es kopi susu gula aren',
    tagline: 'Seduhan pekat supaya tidak tenggelam oleh susu dan aren.',
    serve: 'iced',
    ratio: 10,
    iceShare: 0.2,
    dose: 18,
    robustaPct: 100,
    methodId: 'tiga',
    grindOffset: 0,
    glassIcePerG: 3.5,
    addIns: [
      { name: 'Susu cair dingin', perG: 5.5, tone: 'susu' },
      { name: 'Sirup gula aren', perG: 1.1, sweet: true, tone: 'aren' },
    ],
    prep: 'Sirup aren: 1 bagian gula aren + 1 bagian air panas, aduk sampai larut, dinginkan. Urutan di gelas: sirup, susu, es, lalu kopi paling atas.',
  },
  {
    id: 'klasik',
    name: 'Es kopi susu kental manis',
    tagline: 'Gaya kopi susu warung, manis dan tebal.',
    serve: 'iced',
    ratio: 10,
    iceShare: 0.2,
    dose: 18,
    robustaPct: 100,
    methodId: 'tiga',
    grindOffset: 0,
    glassIcePerG: 3.5,
    addIns: [
      { name: 'Susu cair dingin', perG: 4, tone: 'susu' },
      { name: 'Kental manis', perG: 0.9, sweet: true, tone: 'aren' },
    ],
    prep: 'Larutkan kental manis dengan sedikit seduhan panas dulu, baru campur susu dan es.',
  },
  {
    id: 'tonic',
    name: 'Es kopi tonic',
    tagline: 'Segar dan sedikit asam. Pakai campuran Gayo.',
    serve: 'iced',
    ratio: 11,
    iceShare: 0.25,
    dose: 16,
    robustaPct: 30,
    methodId: 'tiga',
    grindOffset: 0,
    glassIcePerG: 3,
    addIns: [{ name: 'Tonic water dingin', perG: 5.5, tone: 'tonic' }],
    prep: 'Tuang kopi pelan lewat punggung sendok di atas tonic dan es supaya lapisannya terpisah.',
  },
  {
    id: 'panas',
    name: 'Kopi hitam panas',
    tagline: 'V60 klasik untuk diminum langsung.',
    serve: 'hot',
    ratio: 16,
    iceShare: 0,
    dose: 15,
    robustaPct: 70,
    methodId: 'tiga',
    grindOffset: 0,
    glassIcePerG: 0,
    addIns: [],
    prep: 'Panaskan server dan cangkir dengan air panas dulu, lalu buang airnya.',
  },
];

export function menuById(id: string): Menu {
  return MENUS.find((m) => m.id === id) ?? MENUS[0];
}
