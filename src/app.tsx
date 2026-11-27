import { useEffect, useMemo, useState } from 'preact/hooks';
import { compute, defaultInputs, type Inputs, type Suggestion } from './lib/recipe';
import { load, save, type Prefs } from './lib/store';
import { useTimer } from './lib/timer';
import { Racik } from './components/Racik';
import { Target } from './components/Target';
import { Seduh } from './components/Seduh';
import { Rasa } from './components/Rasa';

type Tab = 'racik' | 'target' | 'seduh' | 'rasa';
const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'racik', label: 'Racik' },
  { id: 'target', label: 'Target' },
  { id: 'seduh', label: 'Seduh' },
  { id: 'rasa', label: 'Rasa' },
];

export function App() {
  const [saved] = useState(load);
  const [inputs, setInputs] = useState<Inputs>(saved.inputs);
  const [prefs, setPrefs] = useState<Prefs>(saved.prefs);
  const [targetMl, setTargetMl] = useState(saved.targetMl);
  const [tab, setTab] = useState<Tab>('racik');

  const recipe = useMemo(() => compute(inputs), [inputs]);
  const key = `${inputs.menuId}|${inputs.methodId}|${recipe.dose}|${recipe.hot}`;
  const timer = useTimer(recipe.steps, recipe.totalSec, prefs, key);

  useEffect(() => { save({ inputs, prefs, targetMl }); }, [inputs, prefs, targetMl]);
  useEffect(() => { window.scrollTo(0, 0); }, [tab]);

  const patch = (p: Partial<Inputs>) => setInputs((cur) => ({ ...cur, ...p }));
  const pickMenu = (id: string) => setInputs((cur) => ({ ...defaultInputs(id), form: cur.form, sweet: cur.sweet }));

  const applyTarget = (s: Suggestion, go: 'racik' | 'seduh') => {
    setInputs((cur) => ({ ...defaultInputs(s.menu.id), form: cur.form, sweet: cur.sweet, methodId: s.methodId, amount: s.dose }));
    setTab(go);
  };

  return (
    <div class="shell">
      <header class="top">
        <h1>Napuiss Ngopi</h1>
        <nav class="tabs" aria-label="Halaman">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} class={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              {t.label}
              {t.id === 'seduh' && timer.state === 'running' && <i class="live" aria-label="timer berjalan" />}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {tab === 'racik' && <Racik inputs={inputs} recipe={recipe} onChange={patch} onMenu={pickMenu} onBrew={() => setTab('seduh')} />}
        {tab === 'target' && <Target inputs={inputs} volume={targetMl} onVolume={setTargetMl} onSweet={(sweet) => patch({ sweet })} onApply={applyTarget} />}
        {tab === 'seduh' && <Seduh recipe={recipe} timer={timer} prefs={prefs} onPrefs={(p) => setPrefs((cur) => ({ ...cur, ...p }))} />}
        {tab === 'rasa' && <Rasa />}
      </main>
    </div>
  );
}
