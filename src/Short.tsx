import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import raw from './data/tape.json';
import { resolveTimes } from './lib/timing';
import { ramp } from './lib/motion';
import type { VideoData } from './lib/types';
import { registry } from './scenes/registry';
import { Captions, Flash, Pill, SoundTrack } from './components/Layers';

export const data = raw as unknown as VideoData;
export const DURATION_FRAMES = Math.ceil(data.durationSec * data.meta.fps);

// Crossfade styles vary scene to scene (whip, wipe, flash, fade, whip): never the same twice in a row.
const Transition: React.FC<{ style: string; xf: number; children: React.ReactNode }> = ({ style, xf, children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = xf > 0 ? ramp(f / fps, 0, xf) : 1;
  let css: React.CSSProperties;
  if (style === 'whip') css = { opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * 40}%)`, filter: `blur(${(1 - p) * 14}px)` };
  else if (style === 'wipe') css = { clipPath: `circle(${p * 150}% at 50% 55%)` };
  else css = { opacity: p };
  return (<AbsoluteFill style={css}>{children}{style === 'flash' && <Flash at={xf * 0.5} t={f / fps} strength={0.7} />}</AbsoluteFill>);
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const R = useMemo(() => resolveTimes(data), []);
  return (
    <AbsoluteFill style={{ background: '#05070c' }}>
      {R.scenes.map((s) => {
        const Scene = registry[s.component], from = Math.round((s.from - s.xf) * fps);
        return (<Sequence key={s.id} from={from} durationInFrames={Math.round(s.to * fps) - from}><Transition style={s.xfStyle} xf={s.xf}><Scene params={s.params} /></Transition></Sequence>);
      })}
      {R.overlays.map((o, i) => (t >= o.from && t <= o.to) ? <Pill key={i} text={o.text} local={t - o.from} dur={o.dur} x={o.x} y={o.y} /> : null)}
      <Captions data={data} t={t} />
      <SoundTrack data={data} curves={R.curves} heroes={R.heroes} />
    </AbsoluteFill>
  );
};
