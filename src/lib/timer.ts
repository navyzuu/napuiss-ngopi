import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { Step } from './methods';
import type { Prefs } from './store';

export type TimerState = 'idle' | 'running' | 'paused' | 'done';

export interface TimerApi {
  state: TimerState;
  elapsed: number;
  index: number;
  start(): void;
  pause(): void;
  reset(): void;
}

export function stepIndexAt(steps: Step[], sec: number): number {
  let idx = -1;
  for (let i = 0; i < steps.length; i++) if (steps[i].at <= sec) idx = i;
  return idx;
}

let audio: AudioContext | null = null;

function beep(long: boolean) {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    audio ??= new Ctor();
    if (audio.state === 'suspended') void audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    osc.frequency.value = long ? 660 : 880;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.25, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (long ? 0.7 : 0.25));
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + (long ? 0.75 : 0.3));
  } catch {
    // Audio diblokir browser: getar dan teks di layar tetap memberi tahu.
  }
}

/**
 * Timer berbasis jam dinding (bukan hitungan interval), jadi tidak melenceng
 * saat tab sempat tertahan. `resetKey` berubah → timer kembali ke awal.
 */
export function useTimer(steps: Step[], totalSec: number, prefs: Prefs, resetKey: string): TimerApi {
  const [state, setState] = useState<TimerState>('idle');
  const [elapsed, setElapsed] = useState(0);
  const base = useRef(0); // ms terkumpul sebelum jeda terakhir
  const startedAt = useRef(0);
  const lastIndex = useRef(-1);
  const wake = useRef<WakeLockSentinel | null>(null);

  const release = useCallback(() => {
    void wake.current?.release().catch(() => undefined);
    wake.current = null;
  }, []);

  const reset = useCallback(() => {
    base.current = 0;
    lastIndex.current = -1;
    setElapsed(0);
    setState('idle');
    release();
  }, [release]);

  useEffect(() => { reset(); }, [resetKey, reset]);

  useEffect(() => {
    if (state !== 'running') return;
    const tick = () => {
      const ms = base.current + (performance.now() - startedAt.current);
      const sec = ms / 1000;
      const idx = stepIndexAt(steps, sec);
      if (idx > lastIndex.current) {
        const first = lastIndex.current === -1 && idx === 0; // nada awal sudah dibunyikan oleh tombol mulai
        lastIndex.current = idx;
        const last = steps[idx].kind === 'finish';
        if (!first && prefs.sound) beep(last);
        if (prefs.vibrate) navigator.vibrate?.(last ? [200, 100, 200] : 120);
      }
      if (sec >= totalSec) {
        setElapsed(totalSec);
        setState('done');
        release();
        return;
      }
      setElapsed(sec);
    };
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [state, steps, totalSec, prefs.sound, prefs.vibrate, release]);

  // Layar yang mati saat menyeduh bikin timer tidak terlihat; minta layar tetap menyala.
  useEffect(() => {
    if (state !== 'running' || !prefs.keepAwake || !('wakeLock' in navigator)) return;
    let cancelled = false;
    const ask = () => {
      navigator.wakeLock.request('screen').then((s) => {
        if (cancelled) void s.release();
        else wake.current = s;
      }).catch(() => undefined);
    };
    ask();
    const onVis = () => { if (document.visibilityState === 'visible' && !wake.current) ask(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      release();
    };
  }, [state, prefs.keepAwake, release]);

  const start = useCallback(() => {
    // Dipanggil dari ketukan pengguna, jadi aman membuka audio di sini.
    if (prefs.sound) beep(false);
    startedAt.current = performance.now();
    setState('running');
  }, [prefs.sound]);

  const pause = useCallback(() => {
    base.current += performance.now() - startedAt.current;
    setState('paused');
  }, []);

  const doReset = useCallback(() => reset(), [reset]);

  return { state, elapsed, index: stepIndexAt(steps, elapsed), start, pause, reset: doReset };
}
