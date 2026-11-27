import { useMemo, useState } from 'preact/hooks';
import { METHODS } from '../lib/methods';
import {
  beanName, beanProfile, compute, defaultInputs, GRINDER_CAPACITY_G, HEADSPACE, SWEET_LABEL, suggest,
  type Fit, type Inputs, type Suggestion,
} from '../lib/recipe';
import { Section, Segmented, Stepper } from './Controls';
import { SWATCH } from './Glass';

const SIZES = [250, 300, 350, 400, 500];
const FIT_TEXT: Record<Fit, string> = {
  pas: 'Pas untuk menu ini',
  besar: 'Porsi besar, kopi banyak',
  kecil: 'Porsi kecil untuk menu ini',
};

const ratioText = (n: number) => `1 : ${Number.isInteger(n) ? n : n.toFixed(1)}`;

export function Target(props: {
  inputs: Inputs;
  volume: number;
  onVolume(v: number): void;
  onSweet(s: 0 | 1 | 2): void;
  onApply(s: Suggestion, go: 'racik' | 'seduh'): void;
}) {
  const { inputs, volume } = props;
  const list = useMemo(() => suggest(volume, inputs.sweet), [volume, inputs.sweet]);
  const [pick, setPick] = useState<string | null>(null);
  const chosen = list.find((s) => s.menu.id === pick) ?? list[0];

  const recipe = compute({
    ...defaultInputs(chosen.menu.id),
    form: inputs.form,
    sweet: inputs.sweet,
    robustaPct: chosen.menu.robustaPct,
    methodId: chosen.methodId,
    amount: chosen.dose,
  });
  const method = METHODS.find((m) => m.id === chosen.methodId) ?? METHODS[0];
  const hasSweet = chosen.menu.addIns.some((a) => a.sweet);
  const milk = recipe.addIns.find((a) => a.tone === 'susu');

  return (
    <div class="target">
      <h2 class="page">Target gelas</h2>
      <p class="lead">
        Isi ukuran gelas Anda. Aplikasi menghitung kopi yang dibutuhkan, rasio, metode, dan menu yang paling
        cocok. Isi dihitung {Math.round((1 - HEADSPACE) * 100)}% dari ukuran gelas, sisanya ruang kosong supaya tidak tumpah.
      </p>

      <Section id="t-ukuran" title="Ukuran gelas">
        <Stepper label="Ukuran gelas" value={volume} step={10} min={150} max={700} unit="ml" onChange={props.onVolume} />
        <div class="chips">
          {SIZES.map((v) => (
            <button key={v} type="button" aria-pressed={volume === v} class={volume === v ? 'chip on' : 'chip'} onClick={() => props.onVolume(v)}>
              {v} ml
            </button>
          ))}
        </div>
      </Section>

      <Section id="t-menu" title="Menu yang cocok" hint={`Urut dari yang paling pas untuk gelas ${volume} ml.`}>
        <div class="picks" role="radiogroup" aria-label="Menu yang cocok">
          {list.map((s, i) => (
            <button
              key={s.menu.id}
              type="button"
              role="radio"
              aria-checked={s.menu.id === chosen.menu.id}
              class={s.menu.id === chosen.menu.id ? 'pick on' : 'pick'}
              onClick={() => setPick(s.menu.id)}
            >
              <span class="pname">{s.menu.name}{i === 0 && <em class="best">paling pas</em>}</span>
              <span class="pdose"><b>{s.dose}</b> g kopi</span>
              <span class="pfit">{FIT_TEXT[s.fit]}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section id="t-resep" title={`Resep ${chosen.menu.name.toLowerCase()}, ${volume} ml`}>
        <ul class="ledger" aria-label="Takaran">
          <li><span class="dot" style={`background:${SWATCH.kopi}`} /><span>Kopi, {inputs.form === 'biji' ? 'digiling' : 'bubuk medium'}</span><b>{recipe.dose} g</b></li>
          <li class="plain"><span class="dot none" /><span>Air panas {recipe.tempC}°C</span><b>{recipe.hot} g</b></li>
          {recipe.brewIce > 0 && <li class="plain"><span class="dot none" /><span>Es batu di server</span><b>{recipe.brewIce} g</b></li>}
          {recipe.addIns.map((a) => (
            <li key={a.name}><span class="dot" style={`background:${SWATCH[a.tone]}`} /><span>{a.name}</span><b>{a.grams} g</b></li>
          ))}
          {recipe.glassIce > 0 && <li class="plain"><span class="dot none" /><span>Es batu di gelas</span><b>{recipe.glassIce} g</b></li>}
          <li class="total"><span class="dot none" /><span>Isi gelas, termasuk es</span><b>{chosen.fillMl} ml</b></li>
        </ul>

        {hasSweet && (
          <Segmented
            label="Tingkat manis"
            value={inputs.sweet}
            options={SWEET_LABEL.map((label, i) => ({ value: i as 0 | 1 | 2, label }))}
            onChange={props.onSweet}
          />
        )}

        <h3>Rasio</h3>
        <ul class="ledger" aria-label="Rasio">
          <li class="plain"><span class="dot none" /><span>Air total untuk seduhan, per kopi</span><b>{ratioText(chosen.menu.ratio)}</b></li>
          <li class="plain"><span class="dot none" /><span>Air panas saja, per kopi</span><b>{ratioText(Math.round((recipe.hot / recipe.dose) * 10) / 10)}</b></li>
          <li class="plain"><span class="dot none" /><span>Kopi dan semua cairan di gelas</span><b>{ratioText(Math.round((recipe.liquid / recipe.dose) * 10) / 10)}</b></li>
          {milk && <li class="plain"><span class="dot none" /><span>Susu, per kopi</span><b>{ratioText(Math.round((milk.grams / recipe.dose) * 10) / 10)}</b></li>}
        </ul>

        <h3>Biji</h3>
        <p class="note"><b>{beanName(chosen.menu.robustaPct)}.</b> {beanProfile(chosen.menu.robustaPct)}</p>

        <h3>Metode</h3>
        <p class="note"><b>{method.name}.</b> {chosen.methodWhy}</p>

        <h3>Giling</h3>
        <p class="note">
          {inputs.form === 'bubuk' ? 'Pakai bubuk medium apa adanya.' : <><b>{recipe.grind.label}</b>, {recipe.grind.likeness}.</>}
          {inputs.form === 'biji' && chosen.loads > 1
            ? ` Penampung grinder ${GRINDER_CAPACITY_G} g, jadi giling ${chosen.loads} kali, masing-masing ${recipe.loads.each} g.`
            : ''}
        </p>
        {chosen.dose > 20 && <p class="note">Dripper V60 ukuran 01 sempit untuk lebih dari sekitar 20 g. Pakai ukuran 02 bila ada.</p>}
        {chosen.dose < 10 && <p class="note">Kopi sangat sedikit, bed tipis dan gampang tembus. Hasil lebih stabil kalau gelasnya diperbesar atau dosis dinaikkan.</p>}

        <div class="twin">
          <button type="button" class="ghost" onClick={() => props.onApply(chosen, 'racik')}>Atur di Racik</button>
          <button type="button" class="cta" onClick={() => props.onApply(chosen, 'seduh')}>Mulai seduh</button>
        </div>
      </Section>
    </div>
  );
}
