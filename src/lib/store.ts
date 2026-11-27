import { defaultInputs, type Inputs } from './recipe';
import { MENUS } from './menus';
import { METHODS } from './methods';

const KEY = 'napuiss-ngopi:v1';

export interface Prefs {
  sound: boolean;
  vibrate: boolean;
  keepAwake: boolean;
}

export interface Saved {
  inputs: Inputs;
  prefs: Prefs;
  targetMl: number;
}

const DEFAULT_PREFS: Prefs = { sound: true, vibrate: true, keepAwake: true };

const num = (v: unknown, lo: number, hi: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;

/** Baca simpanan lama dengan aman: nilai rusak atau asing diganti bawaan, tidak pernah melempar galat. */
export function load(): Saved {
  const base = defaultInputs(MENUS[0].id);
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { inputs: base, prefs: DEFAULT_PREFS, targetMl: 400 };
    const j = JSON.parse(raw) as { inputs?: Partial<Inputs>; prefs?: Partial<Prefs>; targetMl?: number };
    const i = j.inputs ?? {};
    const menu = MENUS.find((m) => m.id === i.menuId) ?? MENUS[0];
    const d = defaultInputs(menu.id);
    const inputs: Inputs = {
      menuId: menu.id,
      robustaPct: Math.round(num(i.robustaPct, 0, 100, d.robustaPct) / 10) * 10,
      form: i.form === 'bubuk' ? 'bubuk' : 'biji',
      methodId: METHODS.some((m) => m.id === i.methodId) ? (i.methodId as string) : d.methodId,
      ratio: num(i.ratio, 6, 20, d.ratio),
      anchor: i.anchor === 'water' ? 'water' : 'dose',
      amount: num(i.amount, 5, 900, d.amount),
      sweet: i.sweet === 0 || i.sweet === 2 ? i.sweet : 1,
    };
    const p = j.prefs ?? {};
    const prefs: Prefs = {
      sound: p.sound !== false,
      vibrate: p.vibrate !== false,
      keepAwake: p.keepAwake !== false,
    };
    return { inputs, prefs, targetMl: Math.round(num(j.targetMl, 150, 700, 400) / 10) * 10 };
  } catch {
    return { inputs: base, prefs: DEFAULT_PREFS, targetMl: 400 };
  }
}

export function save(s: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Mode privat atau penyimpanan penuh: aplikasi tetap jalan, hanya tidak mengingat pilihan.
  }
}
