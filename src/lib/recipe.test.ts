import { describe, expect, it } from 'vitest';
import { compute, defaultInputs, grindSteps, tempFor, GRINDER_CAPACITY_G } from './recipe';
import { MENUS, menuById } from './menus';
import { METHODS } from './methods';

describe('compute', () => {
  it('es kopi hitam bawaan: 15 g kopi, 225 g air total, 135 panas + 90 es', () => {
    const r = compute(defaultInputs('hitam'));
    expect(r.dose).toBe(15);
    expect(r.totalWater).toBe(225);
    expect(r.hot).toBe(135);
    expect(r.brewIce).toBe(90);
    expect(r.hot + r.brewIce).toBe(r.totalWater);
  });

  it('mengunci air: dosis dihitung dari air dan rasio', () => {
    const r = compute({ ...defaultInputs('hitam'), anchor: 'water', amount: 300, ratio: 15 });
    expect(r.dose).toBe(20);
    expect(r.totalWater).toBe(300);
  });

  it('bahan tambahan ikut skala dosis dan pengaturan manis', () => {
    const base = compute(defaultInputs('aren'));
    const sweeter = compute({ ...defaultInputs('aren'), sweet: 2 });
    const bigger = compute({ ...defaultInputs('aren'), amount: 36 });
    const sirup = (x: typeof base) => x.addIns.find((a) => a.tone === 'aren')!.grams;
    const susu = (x: typeof base) => x.addIns.find((a) => a.tone === 'susu')!.grams;
    expect(sirup(sweeter)).toBeGreaterThan(sirup(base));
    expect(susu(sweeter)).toBe(susu(base));
    expect(susu(bigger)).toBe(susu(base) * 2);
  });

  it('dosis di atas kapasitas grinder dibagi beberapa kali giling', () => {
    const r = compute({ ...defaultInputs('aren'), amount: 25 });
    expect(r.loads.count).toBe(2);
    expect(r.loads.each).toBeLessThanOrEqual(GRINDER_CAPACITY_G);
    expect(compute(defaultInputs('hitam')).loads.count).toBe(1);
  });

  it('rasio dibatasi 6..20', () => {
    expect(compute({ ...defaultInputs('hitam'), ratio: 99 }).totalWater).toBe(15 * 20);
    expect(compute({ ...defaultInputs('hitam'), ratio: 1 }).totalWater).toBe(15 * 6);
  });
});

describe('suhu dan gilingan', () => {
  it('robusta lebih dingin daripada gayo', () => {
    expect(tempFor(100)).toBe(88);
    expect(tempFor(0)).toBe(93);
    expect(tempFor(100)).toBeLessThan(tempFor(50));
  });

  it('robusta digiling sedikit lebih kasar, dan tidak pernah -0', () => {
    const m = menuById('panas');
    expect(grindSteps(100, m, 0)).toBeGreaterThanOrEqual(grindSteps(0, m, 0));
    expect(Object.is(grindSteps(50, m, 0), -0)).toBe(false);
  });
});

describe('langkah timer', () => {
  const cases = MENUS.flatMap((m) => METHODS.map((me) => [m.id, me.id] as const));
  it.each(cases)('menu %s + metode %s: urut waktu, air naik, berakhir di total air panas', (menuId, methodId) => {
    for (const amount of [10, 15, 18, 30]) {
      const r = compute({ ...defaultInputs(menuId), methodId, amount });
      const times = r.steps.map((s) => s.at);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(new Set(times).size).toBe(times.length);
      const pours = r.steps.filter((s) => s.kind === 'pour');
      let prev = 0;
      for (const p of pours) {
        expect(p.targetG!).toBeGreaterThan(prev);
        prev = p.targetG!;
      }
      expect(prev).toBe(r.hot);
      expect(r.steps[r.steps.length - 1].kind).toBe('finish');
      expect(r.totalSec).toBeGreaterThan(pours[pours.length - 1].at);
    }
  });

  it('lebih banyak air berarti timer lebih panjang', () => {
    const small = compute({ ...defaultInputs('hitam'), amount: 10 });
    const big = compute({ ...defaultInputs('hitam'), amount: 30 });
    expect(big.totalSec).toBeGreaterThan(small.totalSec);
  });
});

import { doseForVolume, suggest, perGramOfCoffee, recommendMethod, HEADSPACE } from './recipe';

describe('target mililiter', () => {
  it('isi gelas hasil hitung sesuai target (selisih paling jauh setengah gram kopi)', () => {
    for (const m of MENUS) {
      for (const v of [250, 300, 400, 500]) {
        const dose = doseForVolume(m, 1, v);
        const r = compute({ ...defaultInputs(m.id), amount: dose });
        const total = r.liquid + r.glassIce;
        const target = v * (1 - HEADSPACE);
        expect(Math.abs(total - target)).toBeLessThanOrEqual(perGramOfCoffee(m, m.ratio, 1) * 0.5 + 3);
      }
    }
  });

  it('target lebih besar butuh kopi lebih banyak', () => {
    const m = menuById('aren');
    expect(doseForVolume(m, 1, 500)).toBeGreaterThan(doseForVolume(m, 1, 300));
  });

  it('lebih manis berarti lebih sedikit kopi untuk gelas yang sama', () => {
    const m = menuById('aren');
    expect(doseForVolume(m, 2, 400)).toBeLessThan(doseForVolume(m, 0, 400));
  });

  it('daftar saran urut dari yang paling pas dan memuat semua menu', () => {
    const s = suggest(400, 1);
    expect(s).toHaveLength(MENUS.length);
    expect(s[0].menu.id).toBe('aren');
    expect(s.every((x) => !('score' in x))).toBe(true);
  });

  it('gelas kecil menandai menu besar sebagai terlalu kecil/besar dengan benar', () => {
    const big = suggest(700, 1).find((x) => x.menu.id === 'panas')!;
    expect(big.fit).toBe('besar');
    const small = suggest(150, 1).find((x) => x.menu.id === 'aren')!;
    expect(small.fit).toBe('kecil');
  });

  it('metode mengikuti ukuran bed kopi', () => {
    const m = menuById('hitam');
    expect(recommendMethod(m, 10).id).toBe('satu');
    expect(recommendMethod(m, 15).id).toBe(m.methodId);
    expect(recommendMethod(m, 30).id).toBe('pulse');
  });
});
