// Metode seduh V60. Setiap metode menghasilkan daftar langkah yang ikut
// menyesuaikan jumlah kopi dan air, jadi rasio custom otomatis mengubah timer.

export interface Step {
  /** Detik sejak timer mulai. */
  at: number;
  kind: 'pour' | 'swirl' | 'finish';
  title: string;
  detail: string;
  /** Berat air kumulatif di timbangan setelah langkah ini (gram). */
  targetG?: number;
  /** Lama menuang (detik). */
  pourSec?: number;
}

export interface BuildCtx {
  dose: number;
  /** Air panas yang melewati kopi (tanpa es di server). */
  hot: number;
  iced: boolean;
}

export interface Method {
  id: string;
  name: string;
  blurb: string;
  /** Tambahan langkah gilingan relatif terhadap medium. */
  grindOffset: number;
  build(ctx: BuildCtx): Step[];
}

/** Waktu ikut membesar kalau air lebih banyak; dibulatkan 5 detik biar mudah diikuti. */
export function timeScale(hot: number): number {
  return Math.min(1.35, Math.max(0.8, Math.sqrt(hot / 135)));
}
const snap = (s: number) => Math.max(5, Math.round(s / 5) * 5);

function bloomFor(dose: number, hot: number, mult: number): number {
  return Math.max(1, Math.min(Math.round(dose * mult), Math.round(hot * 0.4)));
}

function finishStep(at: number, iced: boolean): Step {
  return {
    at,
    kind: 'finish',
    title: 'Selesai menetes',
    detail: iced
      ? 'Angkat dripper, putar server sampai es larut, lalu tuang ke gelas.'
      : 'Angkat dripper, putar server pelan, lalu sajikan.',
  };
}

const swirlStep = (at: number): Step => ({
  at,
  kind: 'swirl',
  title: 'Putar dripper',
  detail: 'Goyang dripper searah jarum jam satu kali supaya ampas datar.',
});

const satu: Method = {
  id: 'satu',
  name: 'Satu tuang',
  blurb: 'Bloom lalu satu tuangan panjang. Paling gampang dan stabil.',
  grindOffset: 0,
  build({ dose, hot, iced }) {
    const k = timeScale(hot);
    const t = (s: number) => snap(s * k);
    const bloom = bloomFor(dose, hot, 2.5);
    const main = t(40);
    const mainDur = t(45);
    return [
      { at: 0, kind: 'pour', title: 'Bloom', detail: `Tuang ${bloom} g, pastikan semua bubuk basah, lalu diamkan.`, targetG: bloom, pourSec: 10 },
      { at: main, kind: 'pour', title: 'Tuang utama', detail: `Tuang melingkar dari tengah ke luar, pelan dan rata, sampai ${hot} g.`, targetG: hot, pourSec: mainDur },
      swirlStep(main + mainDur + 5),
      finishStep(t(150), iced),
    ];
  },
};

const tiga: Method = {
  id: 'tiga',
  name: 'Tiga tuang',
  blurb: 'Bloom, dua tuangan. Seimbang antara manis dan bodi, cocok untuk robusta.',
  grindOffset: 0,
  build({ dose, hot, iced }) {
    const k = timeScale(hot);
    const t = (s: number) => snap(s * k);
    const bloom = bloomFor(dose, hot, 2);
    const first = Math.round(hot * 0.6);
    const p1 = t(40);
    const p2 = t(80);
    const dur = t(25);
    return [
      { at: 0, kind: 'pour', title: 'Bloom', detail: `Tuang ${bloom} g, pastikan semua bubuk basah, lalu diamkan.`, targetG: bloom, pourSec: 10 },
      { at: p1, kind: 'pour', title: 'Tuang pertama', detail: `Tuang melingkar sampai ${first} g.`, targetG: first, pourSec: dur },
      { at: p2, kind: 'pour', title: 'Tuang kedua', detail: `Tuang pelan sampai ${hot} g. Jaga permukaan air tetap rata.`, targetG: hot, pourSec: dur },
      swirlStep(p2 + dur + 5),
      finishStep(t(165), iced),
    ];
  },
};

const pulse: Method = {
  id: 'pulse',
  name: 'Tuang berkala',
  blurb: 'Empat tuangan kecil tiap 30 detik. Ekstraksi merata, hasilnya bersih.',
  grindOffset: 0,
  build({ dose, hot, iced }) {
    const k = timeScale(hot);
    const t = (s: number) => snap(s * k);
    const bloom = bloomFor(dose, hot, 2);
    const rest = hot - bloom;
    const steps: Step[] = [
      { at: 0, kind: 'pour', title: 'Bloom', detail: `Tuang ${bloom} g, pastikan semua bubuk basah, lalu diamkan.`, targetG: bloom, pourSec: 10 },
    ];
    const gap = t(30);
    const start = t(40);
    for (let i = 1; i <= 4; i++) {
      const target = i === 4 ? hot : bloom + Math.round((rest * i) / 4);
      steps.push({
        at: start + gap * (i - 1),
        kind: 'pour',
        title: `Tuang ${i} dari 4`,
        detail: `Tuang pelan sampai ${target} g, lalu tunggu tuangan berikutnya.`,
        targetG: target,
        pourSec: Math.min(15, gap - 5),
      });
    }
    const lastAt = start + gap * 3;
    steps.push(swirlStep(lastAt + gap));
    steps.push(finishStep(t(185), iced));
    return steps;
  },
};

const empatEnam: Method = {
  id: 'empat-enam',
  name: '4:6 Kasuya',
  blurb: 'Lima tuangan sama besar tiap 45 detik, gilingan lebih kasar. Lebih lambat, rasa bersih.',
  grindOffset: 1,
  build({ hot, iced }) {
    const k = timeScale(hot);
    const gap = snap(45 * k);
    const steps: Step[] = [];
    for (let i = 1; i <= 5; i++) {
      const target = i === 5 ? hot : Math.round((hot * i) / 5);
      steps.push({
        at: gap * (i - 1),
        kind: 'pour',
        title: i === 1 ? 'Tuang 1 dari 5 (bloom)' : `Tuang ${i} dari 5`,
        detail: i === 1
          ? `Tuang sampai ${target} g, basahi semua bubuk.`
          : `Tuang pelan sampai ${target} g.`,
        targetG: target,
        pourSec: Math.min(15, gap - 10),
      });
    }
    steps.push(finishStep(gap * 5 + snap(30 * k), iced));
    return steps;
  },
};

export const METHODS: Method[] = [tiga, satu, pulse, empatEnam];

export function methodById(id: string): Method {
  return METHODS.find((m) => m.id === id) ?? METHODS[0];
}
