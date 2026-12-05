# Tape glow video (Remotion + Three.js), 720x1280, about 54 s (first-guess timing)

Script: `script.txt` (15 lines). Six scenes with five different visual setups:

| Scene | Lines | Setup | What you see |
|---|---|---|---|
| TapeHook | 1-2 | exterior, macro | dark room, tape peeling, blue light on the peel line |
| TapeCharge | 3-6 | molecular, micro | two atom lattices cling, separate, electrons hop across, + and - |
| TapeField | 7-8 | flat 2D diagram | gap widens, field arrows grow, field-vs-gap graph draws |
| TapeSpark | 9-12 | gap cross-section | electrons accelerate, hit air molecules, air flashes, repeats |
| TapeVacuum | 13-14 | vacuum chamber, then cut into the gap | air pumped out, glow dies; electrons at full speed, X-rays |
| TapeOutro | 15 | exterior again | pull back to the first frame |

## Rules this project follows (skill section 18)
1. **Voiceover is required.** `public/voice.mp3` is not included. The render workflow fails without it. See `voice-direction.md`.
2. **Phenomenon sound effects** as well as narrative ones. Each scene lists them in `src/data/tape.plan.json` (`phenomena`). Two beds follow physical curves (`curves.peel`, `curves.hum`), and discrete sounds fire from the same events that draw the picture. The sounds in `public/sfx` are synthesised PLACEHOLDERS: replace them with real recordings and listen-check.
3. **Visual variety**: setups, scale change, diagram beat and crossfade styles are all in the plan and checked by `npm test`.

## Run
    npm install
    npm run sfx        # placeholder sounds + music bed
    npm run script     # script.txt + plan -> src/data/tape.json (FIRST-GUESS timings)
    # record the voiceover -> public/voice.mp3, transcribe with Whisper (word timestamps) -> whisper.json
    npm run retime     # real sentence times, then re-derives the sound cues
    npm test           # physics, sound layers, visual variety, retime
    npm run dev        # Remotion Studio (needs public/voice.mp3)
    npm run test-render   # frames 0-150 first, then npm run render

X-rays are invisible; the rays in the picture are a symbol, and the pill says so.
