import { MENUS } from '../lib/menus';
import { METHODS } from '../lib/methods';
import {
  beanName, beanProfile, defaultInputs, GRINDER_CAPACITY_G, SWEET_LABEL,
  type Inputs, type Recipe,
} from '../lib/recipe';
import { Glass, SWATCH } from './Glass';
import { Section, Segmented, Stepper } from './Controls';

const MIXES = [100, 70, 50, 30];

function bubukNote(steps: number): string {
  if (steps > 0) return 'Bubuk medium sedikit lebih halus dari ideal untuk resep ini. Tuang lebih cepat dan turunkan suhu air 1 sampai 2°C.';
  if (steps < 0) return 'Bubuk medium sedikit lebih kasar dari ideal untuk resep ini. Tuang lebih pelan dan naikkan suhu air 1 sampai 2°C.';
  return 'Cocok. Pakai bubuk medium apa adanya.';
}

export function Racik(props: {
  inputs: Inputs;
  recipe: Recipe;
  onChange(patch: Partial<Inputs>): void;
  onMenu(id: string): void;
  onBrew(): void;
}) {
  const { inputs, recipe, onChange } = props;
  const { menu } = recipe;
  const hasSweet = menu.addIns.some((a) => a.sweet);
  const iced = menu.serve === 'iced';
  const bubuk = inputs.form === 'bubuk';
  const method = METHODS.find((m) => m.id === inputs.methodId) ?? METHODS[0];

  return (
    <div class="racik">
      <div class="menus" role="radiogroup" aria-label="Menu">
        {MENUS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={m.id === menu.id}
            class={m.id === menu.id ? 'menu on' : 'menu'}
            onClick={() => props.onMenu(m.id)}
          >
            <b>{m.name}</b>
          </button>
        ))}
      </div>

      <div class="grid">
        <div class="col result">
          <p class="tagline">{menu.tagline}</p>

          <div class="hero">
            <Glass recipe={recipe} />
            <dl class="big">
              <div>
                <dt>Kopi</dt>
                <dd><span class="num">{recipe.dose}</span> g</dd>
              </div>
              <div>
                <dt>Air panas</dt>
                <dd><span class="num">{recipe.hot}</span> g <span class="sub">{recipe.tempC}°C</span></dd>
              </div>
              <div>
                <dt>Giling</dt>
                <dd class="word">{bubuk ? 'Medium bawaan' : recipe.grind.label}</dd>
              </div>
            </dl>
          </div>

          <ul class="ledger" aria-label="Rincian bahan">
            <li><span class="dot" style={`background:${SWATCH.kopi}`} /><span>Seduhan kopi jadi</span><b>{recipe.coffeeYield} g</b></li>
            {recipe.brewIce > 0 && <li class="plain"><span class="dot none" /><span>Es batu di server</span><b>{recipe.brewIce} g</b></li>}
            {recipe.addIns.map((a) => (
              <li key={a.name}><span class="dot" style={`background:${SWATCH[a.tone]}`} /><span>{a.name}</span><b>{a.grams} g</b></li>
            ))}
            {recipe.glassIce > 0 && <li class="plain"><span class="dot none" /><span>Es batu di gelas</span><b>{recipe.glassIce} g</b></li>}
            <li class="total"><span class="dot none" /><span>Isi gelas tanpa es</span><b>{recipe.liquid} g</b></li>
          </ul>

          <p class="prep">{menu.prep}</p>

          <button type="button" class="cta" onClick={props.onBrew}>Mulai seduh</button>
        </div>

        <div class="col controls">
          <Section id="s-biji" title="Biji" hint={beanProfile(inputs.robustaPct)}>
            <div class="mixrow">
              <span>Robusta</span>
              <input
                type="range" min={0} max={100} step={10}
                value={100 - inputs.robustaPct}
                aria-label="Campuran: geser ke kanan untuk lebih banyak Gayo"
                aria-valuetext={beanName(inputs.robustaPct)}
                onInput={(e) => onChange({ robustaPct: 100 - Number((e.target as HTMLInputElement).value) })}
              />
              <span>Gayo</span>
            </div>
            <p class="mixname">{beanName(inputs.robustaPct)}</p>
            <div class="chips">
              {MIXES.map((p) => (
                <button key={p} type="button" aria-pressed={inputs.robustaPct === p} class={inputs.robustaPct === p ? 'chip on' : 'chip'} onClick={() => onChange({ robustaPct: p })}>
                  {p === 100 ? 'Robusta saja' : `${p} : ${100 - p}`}
                </button>
              ))}
            </div>
            <Segmented
              label="Bentuk kopi"
              value={inputs.form}
              options={[{ value: 'biji', label: 'Biji, giling sendiri' }, { value: 'bubuk', label: 'Bubuk medium' }]}
              onChange={(form) => onChange({ form })}
            />
            {bubuk ? (
              <p class="note">{bubukNote(recipe.grind.steps)}</p>
            ) : (
              <p class="note">
                <b>{recipe.grind.label}</b>, {recipe.grind.likeness}.
                {recipe.loads.count > 1
                  ? ` Penampung grinder hanya ${GRINDER_CAPACITY_G} g, jadi giling ${recipe.loads.count} kali, masing-masing ${recipe.loads.each} g.`
                  : ''}
              </p>
            )}
          </Section>

          <Section id="s-takaran" title="Takaran">
            <div class="row2">
              <span class="lbl">Rasio kopi : air</span>
              <Stepper label="Rasio" value={inputs.ratio} step={0.5} min={6} max={20} decimals={1} prefix="1 :" onChange={(ratio) => onChange({ ratio })} />
            </div>
            <div class="row2">
              <Segmented
                label="Yang dipatok"
                value={inputs.anchor}
                options={[{ value: 'dose', label: 'Patok kopi' }, { value: 'water', label: 'Patok air' }]}
                onChange={(anchor) => onChange({ anchor, amount: anchor === 'dose' ? recipe.dose : recipe.totalWater })}
              />
              {inputs.anchor === 'dose' ? (
                <Stepper label="Kopi" value={inputs.amount} step={0.5} min={5} max={60} decimals={1} unit="g" onChange={(amount) => onChange({ amount })} />
              ) : (
                <Stepper label="Air total" value={inputs.amount} step={10} min={60} max={900} unit="g" onChange={(amount) => onChange({ amount })} />
              )}
            </div>
            <p class="note">
              {iced
                ? `Air total ${recipe.totalWater} g: ${recipe.hot} g panas lewat kopi, ${recipe.brewIce} g es di server.`
                : `Air total ${recipe.totalWater} g, semuanya panas.`}
              {' '}Rasio {inputs.ratio === defaultInputs(menu.id).ratio ? 'bawaan menu' : 'diubah'}.
              {inputs.ratio !== defaultInputs(menu.id).ratio || inputs.amount !== defaultInputs(menu.id).amount ? (
                <> <button type="button" class="link" onClick={() => onChange({ ratio: menu.ratio, anchor: 'dose', amount: menu.dose })}>Kembalikan ke bawaan</button></>
              ) : null}
            </p>
            {hasSweet && (
              <Segmented
                label="Tingkat manis"
                value={inputs.sweet}
                options={SWEET_LABEL.map((label, i) => ({ value: i as 0 | 1 | 2, label }))}
                onChange={(sweet) => onChange({ sweet })}
              />
            )}
          </Section>

          <Section id="s-metode" title="Metode tuang" hint={`${method.blurb}`}>
            <div class="methods" role="radiogroup" aria-label="Metode tuang">
              {METHODS.map((m) => (
                <button key={m.id} type="button" role="radio" aria-checked={m.id === inputs.methodId} class={m.id === inputs.methodId ? 'method on' : 'method'} onClick={() => onChange({ methodId: m.id })}>
                  {m.name}
                </button>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
