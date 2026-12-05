export type Key = { t: number; v: number };
export type SceneParams = { marks: number[]; length: number; lead: number }; // lead = crossfade seconds before the scene's own t = 0
export type SceneProps = { params: SceneParams };
export type Layer = 'narrative' | 'phenomenon';
export type EvKind =
  | 'arrive' | 'whip' | 'pop' | 'count' | 'land' | 'reveal' | 'burst' | 'swap' | 'loop'   // narrative
  | 'rip' | 'static' | 'zap' | 'pump' | 'geiger';                                         // phenomenon
export type Ev = { t: number; kind: EvKind; layer: Layer; gain?: number; i?: number };
export type Cue = { at: number; file: string; vol: number; rate?: number };
export type Visual = { setup: string; scale: string; camera: string; palette: string; background: string; subject: string; light: string; style: string };
export type Plan = {
  meta: { id: string; fps: number; width: number; height: number; voiceFile: string; bedFile: string };
  scenes: { id: string; component: string; sentences: [number, number]; xf?: number; xfStyle?: 'fade' | 'whip' | 'wipe' | 'flash'; visual: Visual; phenomena: { sound: string; driver: string }[] }[];
  overlays: { type: 'pill'; sentence: number; offset: number; dur: number; x: number; y: number; text: string }[];
  curves: Record<string, { sentence: number; v: number }[]>;   // continuous beds: gain follows these (sentence = index of its start; sentences.length = end)
  heroes: { sentence: number; offset: number }[];              // moments the bed ducks so the key sound lands
};
export type VideoData = Plan & { sentences: string[]; sentenceTimes: number[]; durationSec: number; sfx?: Cue[] };
