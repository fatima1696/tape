import { clamp01, lerp, ramp } from './motion';
import { rand } from './rng';

// Closed-form electrons crossing a gap (x axis). Electron i is born at start + i*stagger and repeats every `period`.
// Cycle: 70% crossing (x ~ u^2, so it accelerates), 30% resting / flashing. Outcome is decided at birth, per cycle.
export type ElectronOpts = {
  seed: string; n: number; start: number; stagger: number; period: number;
  xL: number; xR: number; yMin: number; yMax: number; zRange: number;
  air: (tBirth: number) => number;   // 0..1 how much air is in the gap at birth
  vacuum: boolean;                   // true: with no air an electron reaches the far surface at full speed -> X-ray
};
export type Outcome = 'hit' | 'arrive' | 'xray';
export type ElectronState = { x: number; y: number; z: number; u: number; speed: number; outcome: Outcome; flash: number; tEvent: number; stopX: number; age: number };
const CROSS = 0.7;

const cyc = (i: number, o: ElectronOpts) => ({ P: o.period * (0.8 + 0.5 * rand(`${o.seed}-${i}-p`)), t0: o.start + i * o.stagger });
const outcomeOf = (i: number, k: number, tb: number, o: ElectronOpts) => {
  if (o.air(tb) >= 0.5) { const h = 0.55 + 0.35 * rand(`${o.seed}-${i}-${k}-h`); return { outcome: 'hit' as Outcome, stopX: lerp(o.xL, o.xR, h) }; }
  return { outcome: (o.vacuum ? 'xray' : 'arrive') as Outcome, stopX: o.xR };
};

export const electronAt = (i: number, t: number, o: ElectronOpts): ElectronState | null => {
  const { P, t0 } = cyc(i, o);
  if (t < t0) return null;
  const k = Math.floor((t - t0) / P), tb = t0 + k * P, age = (t - tb) / P;
  const { outcome, stopX } = outcomeOf(i, k, tb, o);
  const u = clamp01(age / CROSS);
  const f = clamp01((age - CROSS) / (1 - CROSS));
  return {
    x: lerp(o.xL, stopX, u * u),
    y: lerp(o.yMin, o.yMax, rand(`${o.seed}-${i}-${k}-y`)), z: (rand(`${o.seed}-${i}-${k}-z`) - 0.5) * o.zRange,
    u, speed: u, outcome, stopX, age,
    flash: outcome === 'arrive' || age < CROSS ? 0 : Math.pow(1 - f, 2),
    tEvent: tb + P * CROSS,
  };
};

export const electronEvents = (i: number, from: number, to: number, o: ElectronOpts) => {
  const { P, t0 } = cyc(i, o);
  const out: { t: number; outcome: Outcome }[] = [];
  for (let k = Math.max(0, Math.floor((from - t0) / P)); t0 + k * P <= to; k++) {
    const tb = t0 + k * P, { outcome } = outcomeOf(i, k, tb, o), te = tb + P * CROSS;
    if (outcome !== 'arrive' && te >= from && te <= to) out.push({ t: te, outcome });
  }
  return out;
};
export const totalFlash = (t: number, o: ElectronOpts) => {
  let s = 0;
  for (let i = 0; i < o.n; i++) { const e = electronAt(i, t, o); if (e) s += e.flash; }
  return Math.min(1, s);
};
export const airFade = (t: number, a: number, b: number) => ramp(t, a, b);
