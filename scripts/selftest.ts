import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { overshoot, shake } from '../src/lib/motion';
import { rand } from '../src/lib/rng';
import { resolveTimes, curveAt } from '../src/lib/timing';
import { electronAt, electronEvents } from '../src/lib/electrons';
import { eventsToCues, density, layerStats, chirp, LAYER } from '../src/lib/events';
import { chunkSentence } from '../src/lib/captions';
import { PEEL_POINT, PEEL_DIR, tangentError, flicker } from '../src/lib/tape';
import { sceneEvents, sparkOpts, vacuumOpts, lightOn, HOPS, hopStart, HOP_DUR } from '../src/events/tapeEvents';
import type { VideoData, Ev } from '../src/lib/types';

const data: VideoData = JSON.parse(readFileSync(new URL('../src/data/tape.json', import.meta.url), 'utf8'));
const R = resolveTimes(data);
const ok = (n: string) => console.log('ok  ', n);
const sc = (id: string) => R.scenes.find((s) => s.id === id)!;

// ---- helpers & geometry
{ let peak = 0; for (let k = 0; k <= 100; k++) peak = Math.max(peak, overshoot(k / 100, 0, 1)); assert(peak > 1.01 && peak < 1.13); ok('overshoot really overshoots'); }
assert.deepEqual(shake(10, 5, 8, 1, rand), shake(10, 5, 8, 1, rand)); ok('shake deterministic');
assert(tangentError() < 1e-6 && Math.abs(PEEL_POINT[0] * PEEL_DIR[0] + PEEL_POINT[1] * PEEL_DIR[1]) < 1e-9); ok('peel direction is tangent to the roll at the peel point');
assert(flicker(1.01, [1]) > 0.5 && flicker(2, [1]) === 0); ok('flicker flashes at the event time and is dark otherwise');

// ---- sentence anchoring
assert.equal(data.sentences.length, 15); assert.equal(data.sentenceTimes.length, 16);
for (let i = 1; i < R.scenes.length; i++) assert.equal(R.scenes[i].from, R.scenes[i - 1].to);
assert.equal(R.scenes[R.scenes.length - 1].to, data.sentenceTimes[15]); ok('15 lines, 6 scenes tile the whole video');

// ---- the physics the script describes
{ const o = sparkOpts(sc('spark').params);
  for (let i = 0; i < o.n; i++) { let px = -9, pv = -9; for (let k = 0; k <= 20; k++) { const e = electronAt(i, o.start + i * o.stagger + 0.001 + k * 0.03, o)!; if (k > 0) { assert(e.x >= px - 1e-9); assert(e.x - px >= pv - 1e-9, 'x must accelerate'); pv = e.x - px; } px = e.x; } }
  ok('line 9: electrons speed up as they cross the gap (x ~ u^2)'); }
{ const p = sc('spark').params, o = sparkOpts(p), m2 = p.marks[1], m3 = p.marks[2];
  assert.deepEqual(electronAt(3, 6.123, o), electronAt(3, 6.123, o)); ok('electron state is identical when called twice with the same t');
  let hitsBefore = 0, hitsAfter = 0, arrivals = 0;
  for (let i = 0; i < o.n; i++) { for (const e of electronEvents(i, 0, m2 - 0.5, o)) e.outcome === 'hit' && hitsBefore++; for (const e of electronEvents(i, m2 + 2, p.length, o)) e.outcome === 'hit' && hitsAfter++; for (let t = 0.5; t < m2 - 0.4; t += 0.1) { const e = electronAt(i, t, o); if (e && e.outcome === 'arrive') arrivals++; } }
  assert.equal(hitsBefore, 0); assert(hitsAfter > 15); assert(arrivals > 10); ok(`line 10: before the air appears electrons just arrive (${arrivals} samples); after it ${hitsAfter} hit the air`);
  const ev = sceneEvents.spark(p), zaps = ev.filter((e) => e.kind === 'zap'), statics = ev.filter((e) => e.kind === 'static');
  assert(zaps.length > 15 && zaps.every((e) => e.t >= m3 - 0.1) && statics.length > 3 && statics.every((e) => e.t < m3)); ok(`lines 10-12: ${statics.length} dark collisions tick, then ${zaps.length} flash snaps from line 11 on (repeats)`);
  assert(lightOn(p, m3 - 0.5) === 0 && lightOn(p, m3 + 0.5) === 1); ok('line 11: the light turns on at the flash line'); }
{ const p = sc('vacuum').params, o = vacuumOpts(); let xr = 0, hit = 0;
  for (let i = 0; i < o.n; i++) for (const e of electronEvents(i, 0, p.length, o)) e.outcome === 'xray' ? xr++ : hit++;
  assert(xr > 20 && hit === 0); const e = electronAt(2, 2.0, o)!; assert(e.speed <= 1 && e.stopX === o.xR);
  const ev = sceneEvents.vacuum(p); assert(ev.filter((x) => x.kind === 'geiger').length > 5); ok(`lines 13-14: in vacuum nothing stops them: ${xr} full-speed hits, 0 air hits, detector clicks follow`); }
{ const h = R.curves.hum, st = data.sentenceTimes;
  assert(curveAt(h, st[8]) > curveAt(h, st[6]) && curveAt(h, st[11]) >= curveAt(h, st[8]) && curveAt(h, st[13]) < 0.01 && curveAt(h, st[0]) === 0); ok('hum follows the field: rises through lines 7-9, holds while air is there, gone once air is gone');
  const pl = R.curves.peel; assert(curveAt(pl, st[2]) < curveAt(pl, st[3]) && curveAt(pl, st[3]) < curveAt(pl, st[0]) + 0.01 && curveAt(pl, st[15]) < 0.01); ok('peel bed: quiet while clinging (line 3), louder when peeling'); }
{ const p = sc('charge').params, m3 = p.marks[2], m4 = p.marks[3];
  const lastArrival = hopStart(HOPS - 1, m3) + HOP_DUR; assert(lastArrival < m4); ok(`line 5: all ${HOPS} electrons have crossed before line 6 starts (${lastArrival.toFixed(2)} < ${m4.toFixed(2)})`); }

// ---- voiceover-first workflow: retime.mjs
{ const dir = mkdtempSync(join(tmpdir(), 'rt-')), words: { word: string; start: number; end: number }[] = []; let t = 0.4;
  const truth: number[] = [];
  for (const s of data.sentences) { truth.push(+t.toFixed(2)); for (const w of s.split(/\s+/)) { words.push({ word: w, start: +t.toFixed(2), end: +(t + 0.3).toFixed(2) }); t += 0.4; } t += 0.5; }
  writeFileSync(join(dir, 'w.json'), JSON.stringify({ words })); writeFileSync(join(dir, 'd.json'), JSON.stringify(data));
  execFileSync('node', ['scripts/retime.mjs', join(dir, 'd.json'), join(dir, 'w.json')], { stdio: 'pipe' });
  const out: VideoData = JSON.parse(readFileSync(join(dir, 'd.json'), 'utf8')); assert.deepEqual(out.sentenceTimes.slice(0, 15), truth); assert(out.durationSec > truth[14]);
  writeFileSync(join(dir, 'bad.json'), JSON.stringify({ words: words.slice(0, 40) })); let failed = false; try { execFileSync('node', ['scripts/retime.mjs', join(dir, 'd.json'), join(dir, 'bad.json')], { stdio: 'pipe' }); } catch { failed = true; } assert(failed);
  ok('retime.mjs maps real word times to sentence times, and rejects a transcript that does not match the script'); }

// ---- captions
{ const ch = chunkSentence(data.sentences[13], 0, 4.7); assert(ch.every((c) => c.text.split(' ').length <= 4) && ch[0].from === 0); ok('captions chunk to <= 4 words'); }

// ---- rules from section 18: sound layers
const all: Ev[] = [];
for (const s of R.scenes) {
  const evs = sceneEvents[s.id](s.params), cues = eventsToCues(evs), st = layerStats(evs), d = density(evs, s.params.length);
  assert(evs.every((e) => e.layer === LAYER[e.kind])); assert(st.narrative > 0 && st.phenomenon > 0, `${s.id}: both layers needed`); assert(st.phenomenonFirstSecond, `${s.id}: phenomenon event in first second`);
  assert(d.longestGap <= 0.8, `${s.id} longestGap ${d.longestGap}`); assert(d.perSecond >= 0.7);
  const by: Record<string, number[]> = {}; for (const c of cues) (by[c.file.replace(/_\d\.wav$/, '')] ??= []).push(c.at);
  for (const k in by) for (let i = 1; i < by[k].length; i++) assert(by[k][i] - by[k][i - 1] >= 0.12 - 1e-9, `${s.id}/${k}`);
  console.log(`      ${s.id.padEnd(7)} len ${s.params.length.toFixed(2)}s  narrative ${st.narrative}  phenomenon ${st.phenomenon}  longestGap ${d.longestGap.toFixed(2)}`);
  for (const e of evs) all.push({ ...e, t: e.t + s.from });
  assert(data.scenes.find((x) => x.id === s.id)!.phenomena.length >= 1);
}
{ const ph = eventsToCues(all.filter((e) => e.layer === 'phenomenon')).length; assert(ph / data.durationSec >= 0.5); ok(`sound: both layers in every scene; ${ph} phenomenon cues = ${(ph / data.durationSec).toFixed(2)} per second (needs >= 0.5)`); }

// ---- rules from section 18: visual variety
{ const v = data.scenes.map((s) => s.visual), keys = ['camera', 'palette', 'background', 'subject', 'light', 'style'] as const;
  assert(new Set(v.map((x) => x.setup)).size >= 3); for (let i = 1; i < v.length; i++) assert.notEqual(v[i].setup, v[i - 1].setup);
  for (let i = 1; i < v.length; i++) assert(keys.filter((k) => v[i][k] !== v[i - 1][k]).length >= 3, `scene ${i} differs from the previous in < 3 ways`);
  assert(v.some((x, i) => i > 0 && x.scale !== v[i - 1].scale)); assert(v.some((x) => x.style === 'flat-2d'));
  const xf = data.scenes.map((s) => s.xfStyle).filter(Boolean); for (let i = 1; i < xf.length; i++) assert.notEqual(xf[i], xf[i - 1]);
  ok(`visual variety: ${new Set(v.map((x) => x.setup)).size} setups, no repeats back to back, each scene differs from its neighbour in 3+ ways, scale change, flat diagram beat, crossfade styles vary`); }
console.log('\nALL SELFTESTS PASSED');
