import { fmtTime, type Recipe } from '../lib/recipe';
import type { TimerApi } from '../lib/timer';
import type { Prefs } from '../lib/store';

export function Seduh(props: {
  recipe: Recipe;
  timer: TimerApi;
  prefs: Prefs;
  onPrefs(p: Partial<Prefs>): void;
}) {
  const { recipe, timer, prefs } = props;
  const { steps, hot } = recipe;
  const cur = timer.index >= 0 ? steps[timer.index] : null;
  const next = steps[timer.index + 1];
  const idle = timer.state === 'idle';
  const done = timer.state === 'done';

  // Target di timbangan: selama menuang tampilkan target langkah ini, selain itu target terakhir yang sudah lewat.
  const lastPour = idle ? undefined : [...steps.slice(0, Math.max(0, timer.index + 1))].reverse().find((s) => s.targetG);
  const shown = idle ? steps[0] : cur ?? steps[0];
  const gauge = (lastPour?.targetG ?? 0) / hot;
  const upNext = next ? Math.max(0, Math.ceil(next.at - timer.elapsed)) : 0;

  return (
    <div class="seduh">
      <p class="tagline">{recipe.menu.name}: {recipe.dose} g kopi, {hot} g air panas {recipe.tempC}°C</p>

      <div class="clock" aria-live="off">
        <div class="time" role="timer" aria-label="Waktu seduh">{fmtTime(timer.elapsed)}</div>
        <div class="of">dari {fmtTime(recipe.totalSec)}</div>
      </div>

      <div class="now" aria-live="polite">
        <h2>{done ? 'Selesai' : idle ? 'Siap' : shown.title}</h2>
        <p>
          {done
            ? recipe.menu.serve === 'iced' ? 'Putar server sampai es larut, tuang ke gelas, lalu racik sesuai menu.' : 'Sajikan selagi hangat.'
            : idle ? `Basahi filter dengan air panas dan buang airnya. Isi ${recipe.dose} g kopi, taruh di timbangan, nolkan, lalu mulai.`
            : shown.detail}
        </p>
        {!idle && !done && next && <p class="upnext">{next.title} dalam {upNext} detik</p>}
      </div>

      <div class="scale" aria-label="Berat air di timbangan">
        <div class="track"><div class="fill" style={`width:${Math.min(100, gauge * 100)}%`} /></div>
        <div class="readout">
          <span>Timbangan</span>
          <b>{(!idle && !done && shown.targetG) ? `sampai ${shown.targetG} g` : `${lastPour?.targetG ?? 0} g`}</b>
          <span>dari {hot} g</span>
        </div>
      </div>

      <div class="actions">
        {timer.state === 'running' ? (
          <button type="button" class="cta" onClick={timer.pause}>Jeda</button>
        ) : done ? (
          <button type="button" class="cta" onClick={timer.reset}>Seduh lagi</button>
        ) : (
          <button type="button" class="cta" onClick={timer.start}>{timer.state === 'paused' ? 'Lanjut' : 'Mulai'}</button>
        )}
        {(timer.state === 'paused' || timer.state === 'running') && (
          <button type="button" class="ghost" onClick={timer.reset}>Ulang</button>
        )}
      </div>

      <ol class="steps">
        {steps.map((s, i) => {
          const state = done || i < timer.index ? 'past' : i === timer.index ? 'cur' : '';
          return (
            <li key={i} class={state} aria-current={i === timer.index && !done ? 'step' : undefined}>
              <time>{fmtTime(s.at)}</time>
              <span class="what">{s.title}</span>
              <b>{s.targetG ? `${s.targetG} g` : ''}</b>
            </li>
          );
        })}
      </ol>

      <fieldset class="prefs">
        <legend>Saat menyeduh</legend>
        <label><input type="checkbox" checked={prefs.sound} onChange={(e) => props.onPrefs({ sound: (e.target as HTMLInputElement).checked })} /> Bunyi tiap langkah</label>
        <label><input type="checkbox" checked={prefs.vibrate} onChange={(e) => props.onPrefs({ vibrate: (e.target as HTMLInputElement).checked })} /> Getar</label>
        <label><input type="checkbox" checked={prefs.keepAwake} onChange={(e) => props.onPrefs({ keepAwake: (e.target as HTMLInputElement).checked })} /> Layar tetap menyala</label>
      </fieldset>
    </div>
  );
}
