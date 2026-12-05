# Voice direction: dramatic documentary narration

Give this file to the voice actor or TTS together with `script.txt`. Deliver ONE file: `public/voice.mp3`.

**Overall:** low, close-up, hushed at the start, building steadily to the X-ray line, then dropping to a quiet, almost amused last line. Like a nature documentary revealing something secret. Not a flat read, not a hard-sell shout.
**Pace:** about 2.4 to 2.6 words per second. Slow down on the physics lines, speed up slightly while the electrons accelerate (lines 9 to 12).
**Pauses:** about 0.45 s between lines. Hold an extra half-second of silence BEFORE the two hero words (marked ◆) so the sound effect can land: no narration for about 0.5 s around each.

| # | Line | Direction |
|---|---|---|
| 1 | Peel sticky tape in a dark room, and it glows. | Whispered intrigue. Stress **glows**; let it hang. |
| 2 | A faint blue light appears along the peel line. | Soft, wondering. Stress **faint blue**. |
| 3 | Sticky tape clings to the roll's surface. | Matter of fact, slightly slower. |
| 4 | Peeling pulls the two surfaces apart. | Slow, deliberate: **pulls ... apart**. |
| 5 | Electric charge moves from one surface to the other. | Rising curiosity. Stress **moves**. |
| 6 | One side turns positive, the other negative. | Clean contrast: **positive** (up), **negative** (down). |
| 7 | The gap between them is tiny and widens fast. | **tiny** small and quiet, **widens fast** quicker. |
| 8 | The electric field across it grows stronger. | Tension builds; louder on **stronger**. |
| 9 | Electrons are pulled across the gap and speed up. | Accelerate the delivery with the electrons. Stress **speed up**. |
| 10 | They hit the air at high speed. | Sharp, clipped. Stress **hit**. |
| 11 | The air gives off a flash of light. | ◆ Pause before **flash**; say it like a reveal. |
| 12 | This repeats again and again as you peel. | Rhythmic, a little breathless. |
| 13 | In a vacuum, no air slows the electrons down. | Drop the energy, then ominous. Stress **no air**. |
| 14 | They hit the other surface at full speed, and X-rays appear. | Peak intensity. ◆ Pause before **X-rays**; then hit it. |
| 15 | All from peeling a piece of tape. | Quiet, almost a smile. Slowest line. Let it fade out. |

After recording: transcribe with Whisper (word timestamps), save as `whisper.json`, then `npm run retime`.
