// npx tsx scripts/make-cues.ts src/data/tape.json
// Sound is DERIVED from the animation: scene events + overlay events -> cues -> data.sfx. Re-run after every retime.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolveTimes } from '../src/lib/timing';
import { E, eventsToCues, layerStats } from '../src/lib/events';
import { sceneEvents } from '../src/events/tapeEvents';
import type { Ev, VideoData } from '../src/lib/types';

const path = process.argv[2] ?? 'src/data/tape.json';
const data: VideoData = JSON.parse(readFileSync(path, 'utf8'));
const R = resolveTimes(data);
const evs: Ev[] = [];
for (const s of R.scenes) for (const e of sceneEvents[s.id](s.params)) evs.push({ ...e, t: e.t + s.from });
R.overlays.forEach((o, i) => evs.push(E(o.from, 'pop', { i })));
const cues = eventsToCues(evs);
cues.push({ at: 0, file: 'sfx/stinger_0.wav', vol: 0.3 });
cues.push({ at: Math.max(0, data.durationSec - 0.15), file: 'sfx/button_0.wav', vol: 0.3 });
cues.sort((a, b) => a.at - b.at);
data.sfx = cues.map((c) => ({ ...c, at: +c.at.toFixed(3), vol: +c.vol.toFixed(3) }));
writeFileSync(path, JSON.stringify(data, null, 2));
const st = layerStats(evs), ph = cues.filter((c) => /sfx\/(rip|static|zap|pump|geiger)_/.test(c.file)).length;
console.log(`${cues.length} cues over ${data.durationSec}s | phenomenon cues ${ph} = ${(ph / data.durationSec).toFixed(2)}/s (need >= 0.5) | events narrative ${st.narrative}, phenomenon ${st.phenomenon}`);
if (ph / data.durationSec < 0.5 || st.narrative === 0) { console.error('sound layers below the required minimum'); process.exit(1); }
