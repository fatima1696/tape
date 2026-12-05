// node scripts/retime.mjs src/data/tape.json whisper.json
// whisper.json: Whisper output with word timestamps: { "words": [{ "word": "Peel", "start": 0.4, "end": 0.7 }, ...] }
//   (or { "segments": [{ "words": [...] }] }). Sentence starts = the start of each sentence's first word.
// Writes sentenceTimes and durationSec (last word end + 0.7 s tail). Then run: npm run cues
import { readFileSync, writeFileSync } from 'node:fs';
const [, , dataPath, whisperPath] = process.argv;
const data = JSON.parse(readFileSync(dataPath, 'utf8'));
const w = JSON.parse(readFileSync(whisperPath, 'utf8'));
const words = (w.words ?? w.segments.flatMap((s) => s.words)).map((x) => ({ ...x, n: x.word.toLowerCase().replace(/[^a-z0-9']/g, '') })).filter((x) => x.n);
const count = (s) => s.split(/\s+/).map((x) => x.toLowerCase().replace(/[^a-z0-9']/g, '')).filter(Boolean).length;
const total = data.sentences.reduce((a, s) => a + count(s), 0);
if (Math.abs(words.length - total) > 2) { console.error(`transcript has ${words.length} words, script has ${total}: re-record or fix the script`); process.exit(1); }
let i = 0;
const times = data.sentences.map((s) => { const start = words[Math.min(i, words.length - 1)].start; i += count(s); return +start.toFixed(2); });
times.push(+(words[words.length - 1].end + 0.7).toFixed(2));
data.sentenceTimes = times; data.durationSec = times[times.length - 1];
writeFileSync(dataPath, JSON.stringify(data, null, 2));
console.log('retimed:', times.join(' '));
