import { menuById, type Menu } from './menus';
import { methodById, type Step } from './methods';

/** Kapasitas penampung grinder One Two Cups SY-002. */
export const GRINDER_CAPACITY_G = 19;

export type Form = 'biji' | 'bubuk';
export type Anchor = 'dose' | 'water';

export interface Inputs {
  menuId: string;
  /** Persen Robusta Sidikalang; sisanya Arabika Gayo Wine. */
  robustaPct: number;
  form: Form;
  methodId: string;
  /** Air total per 1 g kopi. */
  ratio: number;
  /** Angka yang dikunci pengguna: gram kopi, atau gram air total. */
  anchor: Anchor;
  amount: number;
  /** 0 = kurang manis, 1 = pas, 2 = lebih manis. */
  sweet: 0 | 1 | 2;
}

export interface Line {
  name: string;
  grams: number;
  tone: 'susu' | 'aren' | 'tonic';
}

export interface Grind {
  steps: number;
  label: string;
  likeness: string;
}

export interface Recipe {
  menu: Menu;
  dose: number;
  totalWater: number;
  hot: number;
  brewIce: number;
  /** Seduhan jadi di server, setelah ampas menyerap air dan es mencair. */
  coffeeYield: number;
  addIns: Line[];
  glassIce: number;
  /** Total cairan di gelas, tanpa es batu. */
  liquid: number;
  tempC: number;
  grind: Grind;
  loads: { count: number; each: number };
  steps: Step[];
  totalSec: number;
}

export const SWEET_FACTOR = [0.7, 1, 1.3] as const;
export const SWEET_LABEL = ['Kurang manis', 'Pas', 'Lebih manis'] as const;

const r1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function defaultInputs(menuId: string): Inputs {
  const m = menuById(menuId);
  return {
    menuId: m.id,
    robustaPct: m.robustaPct,
    form: 'biji',
    methodId: m.methodId,
    ratio: m.ratio,
    anchor: 'dose',
    amount: m.dose,
    sweet: 1,
  };
}

export function grindFor(steps: number): Grind {
  const s = clamp(steps, -3, 3);
  const table: Record<number, [string, string]> = {
    [-3]: ['Jauh lebih halus', 'seperti tepung kasar'],
    [-2]: ['Lebih halus 2 langkah', 'seperti garam meja halus'],
    [-1]: ['Lebih halus 1 langkah', 'seperti gula pasir'],
    [0]: ['Medium', 'seperti pasir pantai, sama dengan bubuk medium yang dijual'],
    [1]: ['Lebih kasar 1 langkah', 'seperti garam kasar'],
    [2]: ['Lebih kasar 2 langkah', 'seperti butiran gula batu kecil'],
    [3]: ['Jauh lebih kasar', 'seperti butiran merica kasar'],
  };
  const [label, likeness] = table[s];
  return { steps: s, label, likeness };
}

export function grindSteps(robustaPct: number, menu: Menu, methodOffset: number): number {
  // Robusta medium-dark cepat larut dan gampang pahit, jadi digiling sedikit lebih kasar.
  const bean = robustaPct / 100 - 0.5;
  const raw = bean + menu.grindOffset + methodOffset;
  const rounded = Math.round(raw);
  return rounded === 0 ? 0 : clamp(rounded, -3, 3); // hindari -0
}

export function tempFor(robustaPct: number): number {
  return Math.round(88 + 5 * (1 - robustaPct / 100));
}

export function compute(inp: Inputs): Recipe {
  const menu = menuById(inp.menuId);
  const method = methodById(inp.methodId);
  const ratio = clamp(inp.ratio, 6, 20);

  const dose = r1(clamp(inp.anchor === 'dose' ? inp.amount : inp.amount / ratio, 5, 60));
  const totalWater = Math.round(dose * ratio);
  const brewIce = Math.round(totalWater * menu.iceShare);
  const hot = totalWater - brewIce;
  // Ampas menyerap kira-kira 2x berat kopi.
  const coffeeYield = Math.max(0, totalWater - Math.round(dose * 2));

  const sweetK = SWEET_FACTOR[inp.sweet];
  const addIns: Line[] = menu.addIns.map((a) => ({
    name: a.name,
    tone: a.tone,
    grams: Math.round(dose * a.perG * (a.sweet ? sweetK : 1)),
  }));
  const glassIce = Math.round(dose * menu.glassIcePerG);
  const liquid = coffeeYield + addIns.reduce((s, a) => s + a.grams, 0);

  const steps = method.build({ dose, hot, iced: menu.serve === 'iced' });
  const count = Math.max(1, Math.ceil(dose / GRINDER_CAPACITY_G));

  return {
    menu,
    dose,
    totalWater,
    hot,
    brewIce,
    coffeeYield,
    addIns,
    glassIce,
    liquid,
    tempC: tempFor(inp.robustaPct),
    grind: grindFor(grindSteps(inp.robustaPct, menu, method.grindOffset)),
    loads: { count, each: r1(dose / count) },
    steps,
    totalSec: steps[steps.length - 1].at,
  };
}

export function beanName(robustaPct: number): string {
  if (robustaPct >= 100) return 'Robusta Sidikalang';
  if (robustaPct <= 0) return 'Arabika Gayo Wine';
  return `${robustaPct}% Robusta, ${100 - robustaPct}% Gayo`;
}

export function beanProfile(robustaPct: number): string {
  if (robustaPct >= 90) return 'Tebal, cokelat susu dan karamel, hampir tanpa asam. Kuat menahan susu dan gula aren.';
  if (robustaPct >= 60) return 'Bodi tebal dengan sedikit rasa buah dari Gayo. Pahitnya lebih jinak.';
  if (robustaPct >= 40) return 'Seimbang: bodi cokelat dari Robusta, asam manis seperti anggur dari Gayo.';
  if (robustaPct >= 10) return 'Dominan buah matang dan wine, asamnya terasa. Cocok untuk kopi hitam atau tonic.';
  return 'Wine, buah matang, cokelat pahit manis. Asam jelas, bodi ringan.';
}

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
