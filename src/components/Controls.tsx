import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';

export function Segmented<T extends string | number>(props: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange(v: T): void;
}) {
  return (
    <div class="seg" role="radiogroup" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === props.value}
          class={o.value === props.value ? 'on' : ''}
          onClick={() => props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Angka yang bisa diketik langsung atau digeser dengan tombol; nilai dikunci ke min..max saat selesai mengetik. */
export function Stepper(props: {
  label: string;
  value: number;
  step: number;
  min: number;
  max: number;
  decimals?: number;
  prefix?: string;
  unit?: string;
  onChange(v: number): void;
}) {
  const dec = props.decimals ?? 0;
  const fmt = (n: number) => n.toFixed(dec);
  const [text, setText] = useState(fmt(props.value));
  useEffect(() => setText(fmt(props.value)), [props.value, dec]);

  const commit = (n: number) => {
    const v = Math.min(props.max, Math.max(props.min, n));
    props.onChange(Number(v.toFixed(dec)));
  };
  const onBlur = () => {
    const n = parseFloat(text.replace(',', '.'));
    if (Number.isFinite(n)) commit(n);
    else setText(fmt(props.value));
  };

  return (
    <div class="stepper" role="group" aria-label={props.label}>
      <button type="button" aria-label={`Kurangi ${props.label}`} disabled={props.value <= props.min} onClick={() => commit(props.value - props.step)}>−</button>
      <label>
        {props.prefix && <span class="aff">{props.prefix}</span>}
        <input
          type="text"
          inputMode="decimal"
          aria-label={props.label}
          value={text}
          onInput={(e) => setText((e.target as HTMLInputElement).value)}
          onBlur={onBlur}
          onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
        />
        {props.unit && <span class="aff">{props.unit}</span>}
      </label>
      <button type="button" aria-label={`Tambah ${props.label}`} disabled={props.value >= props.max} onClick={() => commit(props.value + props.step)}>+</button>
    </div>
  );
}

export function Section(props: { title: string; hint?: string; children: ComponentChildren; id?: string }) {
  return (
    <section class="block" aria-labelledby={props.id}>
      <h2 id={props.id}>{props.title}</h2>
      {props.hint && <p class="hint">{props.hint}</p>}
      {props.children}
    </section>
  );
}
