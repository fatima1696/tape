import type { VideoData, Key, SceneParams } from './types';
export const mark = (marks: number[], i: number, fallback: number) => marks[i - 1] ?? fallback; // i is 1-based

export type ResolvedScene = { id: string; component: string; from: number; to: number; xf: number; xfStyle: string; params: SceneParams };

// sentenceTimes has sentences.length + 1 entries (the last is the end of the video)
export const resolveTimes = (d: VideoData) => {
  const st = d.sentenceTimes;
  const curves: Record<string, Key[]> = {};
  for (const [name, ks] of Object.entries(d.curves)) curves[name] = ks.map((k) => ({ t: st[k.sentence], v: k.v }));
  const scenes: ResolvedScene[] = d.scenes.map((s) => {
    const from = st[s.sentences[0]], to = st[s.sentences[1] + 1];
    const marks: number[] = [];
    for (let i = s.sentences[0]; i <= s.sentences[1]; i++) marks.push(st[i] - from);
    return { id: s.id, component: s.component, from, to, xf: s.xf ?? 0, xfStyle: s.xfStyle ?? 'fade', params: { marks, length: to - from, lead: s.xf ?? 0 } };
  });
  const overlays = d.overlays.map((o) => { const from = st[o.sentence] + o.offset; return { ...o, from, to: from + o.dur }; });
  const heroes = d.heroes.map((h) => st[h.sentence] + h.offset);
  return { scenes, overlays, curves, heroes };
};

export const curveAt = (keys: Key[], t: number) => {
  if (!keys.length) return 0;
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (t <= keys[i].t) {
    const k = (t - keys[i - 1].t) / (keys[i].t - keys[i - 1].t || 1);
    return keys[i - 1].v + (keys[i].v - keys[i - 1].v) * (k * k * (3 - 2 * k));
  }
  return keys[keys.length - 1].v;
};
