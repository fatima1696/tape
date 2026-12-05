// PURE (no React/Remotion/Three): scenes draw from these numbers and make-cues.ts reads them,
// so every sound comes from the same state as the picture. Every event carries a layer (narrative | phenomenon).
import { E, chirp } from '../lib/events';
import { airFade, electronEvents, type ElectronOpts } from '../lib/electrons';
import { mark } from '../lib/timing';
import type { Ev, SceneParams } from '../lib/types';
import type { CamKey3D } from '../lib/camera';

export const CAM0: CamKey3D = { t: 0, pos: [2.6, -0.6, 4.2], look: [0.6, -0.9, 0], fov: 30 };   // first key of the video; the outro returns to it
export const HOPS = 24, HOP_STRIDE = 0.13, HOP_DUR = 0.5, HOP_LEAD = 0.1;                         // scene 2: electrons hopping between surfaces
export const ARROWS = 8, ARROW_STRIDE = 0.22;                                                     // scene 3: field arrows
export const hopStart = (i: number, m3: number) => m3 + HOP_LEAD + i * HOP_STRIDE;

// ---- exterior: blue flicker on the peel line (same times drive the light and the snaps) ----
export const hookFlashTimes = (p: SceneParams) => chirp(mark(p.marks, 2, 4.3) + 0.3, p.length - 0.4, 2.5, 5);
export const outroFlashTimes = (p: SceneParams) => chirp(0.3, p.length - 0.3, 3, 5);

export const sparkOpts = (p: SceneParams): ElectronOpts => {
  const m2 = mark(p.marks, 2, 3.9);
  return { seed: 'spark', n: 10, start: 0.2, stagger: 0.25, period: 2.0, xL: -1.0, xR: 1.0, yMin: -1.6, yMax: 1.6, zRange: 0.8,
    air: (tb) => airFade(tb, m2 - 0.2, m2 + 0.2), vacuum: false };
};
export const lightOn = (p: SceneParams, t: number) => { const m3 = mark(p.marks, 3, 7); return Math.min(1, Math.max(0, (t - (m3 - 0.2)) / 0.4)); };  // collisions go dark -> light at line 11
export const vacuumOpts = (): ElectronOpts => ({ seed: 'vac', n: 10, start: 0, stagger: 0.2, period: 1.6, xL: -1.0, xR: 1.0, yMin: -1.6, yMax: 1.6, zRange: 0.8, air: () => 0, vacuum: true });

export const hookEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 4.3);
  return [
    E(0.1, 'arrive'),
    ...chirp(0.15, p.length - 0.2, 5, 8).map((t, i) => E(t, 'rip', { gain: 0.5, i })),                   // tape rips off the roll
    E(m2 + 0.15, 'burst'),                                                                              // blue light appears
    ...hookFlashTimes(p).map((t, i) => E(t, 'zap', { gain: 0.55, i })),                                 // snaps = flickers
    E(p.length - 0.3, 'whip'),
  ];
};

export const chargeEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3.1), m3 = mark(p.marks, 3, 5.9), m4 = mark(p.marks, 4, 9.8);
  return [
    E(0.12, 'arrive'),
    ...chirp(0.3, m2, 2, 3).map((t, i) => E(t, 'rip', { gain: 0.4, i })),                               // clinging: slow creaks
    E(m2 - 0.1, 'whip'),
    ...chirp(m2, m3, 5, 8).map((t, i) => E(t, 'rip', { gain: 0.6, i })),                                // pulled apart: fast ripping
    ...Array.from({ length: HOPS }, (_, i) => E(hopStart(i, m3) + HOP_DUR, 'static', { i })),           // each electron lands
    E(m4 + 0.1, 'land'), E(m4 + 0.4, 'pop'), E(m4 + 0.7, 'pop', { i: 1 }),                              // "+" then "-" appear
    ...chirp(m4 + 0.9, p.length - 0.4, 2, 1.6).map((t, i) => E(t, 'rip', { gain: 0.3, i })),
    E(p.length - 0.3, 'swap'),
  ];
};

export const fieldEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3.9);
  return [
    E(0.12, 'arrive'),
    ...chirp(0.2, p.length - 0.3, 4, 9).map((t, i) => E(t, 'rip', { gain: 0.5, i })),                   // gap widening speeds up
    E(m2 - 0.1, 'whip'),
    ...Array.from({ length: ARROWS }, (_, i) => E(m2 + 0.1 + i * ARROW_STRIDE, 'pop', { i })),          // field arrows appear
    E(p.length - 0.3, 'swap'),
  ];
};

export const sparkEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3.9), m3 = mark(p.marks, 3, 7), m4 = mark(p.marks, 4, 10.6);
  const o = sparkOpts(p), evs: Ev[] = [];
  for (let i = 0; i < o.n; i++) for (const e of electronEvents(i, 0, p.length, o))
    evs.push(e.t < m3 - 0.1 ? E(e.t, 'static', { gain: 0.8, i }) : E(e.t, 'zap', { i }));              // dark collisions tick, then they flash
  return [
    E(0.12, 'arrive'),
    ...chirp(0.2, p.length - 0.3, 3.5, 2.5).map((t, i) => E(t, 'rip', { gain: 0.35, i })),   // peeling carries on under everything
    E(m2 - 0.1, 'whip'), E(m3, 'burst'), E(m4, 'reveal'),
    ...evs,
    E(p.length - 0.3, 'whip'),
  ];
};

export const vacuumEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3.9);
  const o = vacuumOpts(), evs: Ev[] = [];
  for (let i = 0; i < o.n; i++) for (const e of electronEvents(i, m2 - 0.1, p.length, o)) evs.push(E(e.t, 'geiger', { i }));
  return [
    E(0.12, 'arrive'),
    ...chirp(0.3, m2 - 0.2, 3, 5).map((t, i) => E(t, 'pump', { gain: 0.8, i })),                        // air leaves the jar
    E(m2 - 0.3, 'whip'), E(m2 + 0.1, 'burst'),
    ...chirp(m2 + 0.2, p.length - 0.3, 3, 3).map((t, i) => E(t, 'rip', { gain: 0.3, i })),
    ...evs,
    E(p.length - 0.3, 'swap'),
  ];
};

export const outroEvents = (p: SceneParams): Ev[] => [
  E(0.12, 'arrive'),
  ...chirp(0.15, p.length, 5, 8).map((t, i) => E(t, 'rip', { gain: 0.5, i })),
  ...outroFlashTimes(p).map((t, i) => E(t, 'zap', { gain: 0.5, i })),
  E(p.length - 0.45, 'loop'),
];

export const sceneEvents: Record<string, (p: SceneParams) => Ev[]> = {
  hook: hookEvents, charge: chargeEvents, field: fieldEvents, spark: sparkEvents, vacuum: vacuumEvents, outro: outroEvents,
};
