import type { Ev, EvKind, Cue, Layer } from './types';
const DB = (db: number) => Math.pow(10, db / 20);

// kind -> [file base, layer, level dB vs voice, lead seconds]
const TABLE: Record<EvKind, [string, Layer, number, number]> = {
  arrive: ['thud', 'narrative', -14, 0], whip: ['whoosh', 'narrative', -12, 0.12], pop: ['pop', 'narrative', -18, 0],
  count: ['tick', 'narrative', -22, 0], land: ['chime', 'narrative', -12, 0], reveal: ['riser', 'narrative', -10, 0.8],
  burst: ['sparkle', 'narrative', -14, 0], swap: ['swish', 'narrative', -16, 0], loop: ['rwhoosh', 'narrative', -12, 0.5],
  rip: ['rip', 'phenomenon', -20, 0], static: ['static', 'phenomenon', -22, 0], zap: ['zap', 'phenomenon', -14, 0],
  pump: ['pump', 'phenomenon', -18, 0], geiger: ['geiger', 'phenomenon', -16, 0],
};
export const LAYER = Object.fromEntries(Object.entries(TABLE).map(([k, v]) => [k, v[1]])) as Record<EvKind, Layer>;
export const E = (t: number, kind: EvKind, extra: Partial<Ev> = {}): Ev => ({ t, kind, layer: LAYER[kind], ...extra });

const base = (c: Cue) => c.file.replace(/_\d\.wav$/, '');
export function eventsToCues(evs: Ev[], variants = 3): Cue[] {
  const sorted = [...evs].sort((a, b) => a.t - b.t);
  const kept: Ev[] = [];
  const lastOfKind: Partial<Record<EvKind, number>> = {};
  for (const e of sorted) {                                   // merge same-kind cues closer than 0.12 s
    const prev = lastOfKind[e.kind];
    if (prev !== undefined && e.t - prev < 0.12) continue;
    lastOfKind[e.kind] = e.t;
    kept.push(e);
  }
  const cues: Cue[] = kept.map((e, n) => {
    const [b, , db, lead] = TABLE[e.kind];
    const idx = e.i ?? n;
    return { at: Math.max(0, e.t - lead), file: `sfx/${b}_${idx % variants}.wav`, vol: DB(db) * (e.gain ?? 1),
      rate: e.kind === 'pop' || e.kind === 'count' || e.kind === 'static' ? Math.pow(2, (idx % 7) / 12) : undefined };
  });
  cues.sort((a, b) => a.at - b.at);
  for (let i = 1; i < cues.length; i++)                       // different kinds closer than 0.12 s: delay the quieter by 0.05 s
    if (cues[i].at - cues[i - 1].at < 0.12 && base(cues[i]) !== base(cues[i - 1])) (cues[i].vol < cues[i - 1].vol ? cues[i] : cues[i - 1]).at += 0.05;
  cues.sort((a, b) => a.at - b.at);
  const last: Record<string, number> = {};                    // the nudge may re-create a same-kind clash
  return cues.filter((c) => { const k = base(c); if (last[k] !== undefined && c.at - last[k] < 0.12) return false; last[k] = c.at; return true; });
}

export function density(evs: Ev[], len: number) {
  const ts = [0, ...evs.map((e) => e.t).filter((t) => t >= 0 && t <= len).sort((a, b) => a - b), len];
  let longestGap = 0;
  for (let i = 1; i < ts.length; i++) longestGap = Math.max(longestGap, ts[i] - ts[i - 1]);
  return { longestGap, perSecond: evs.length / len };
}
export const layerStats = (evs: Ev[]) => ({
  narrative: evs.filter((e) => e.layer === 'narrative').length,
  phenomenon: evs.filter((e) => e.layer === 'phenomenon').length,
  phenomenonFirstSecond: evs.some((e) => e.layer === 'phenomenon' && e.t <= 1),
});

// event times whose interval slides from 1/rate0 to 1/rate1 across [a, b]
export const chirp = (a: number, b: number, rate0: number, rate1: number) => {
  const out: number[] = [];
  for (let t = a; t < b; ) { out.push(t); const k = Math.min(1, Math.max(0, (t - a) / (b - a))); t += 1 / Math.max(0.1, rate0 + (rate1 - rate0) * k); }
  return out;
};
