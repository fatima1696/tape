import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { overshoot, ramp } from '../lib/motion';
import { curveAt } from '../lib/timing';
import { chunkSentence } from '../lib/captions';
import { rand } from '../lib/rng';
import type { Key, VideoData } from '../lib/types';

export const Backdrop: React.FC<{ css: string }> = ({ css }) => <AbsoluteFill style={{ background: css }} />;
export const GridBg: React.FC<{ color: string; size?: number }> = ({ color, size = 48 }) => (
  <AbsoluteFill style={{ backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`, backgroundSize: `${size}px ${size}px`, pointerEvents: 'none' }} />
);
export const Vignette: React.FC = () => (<AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)', pointerEvents: 'none' }} />);
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{ pointerEvents: 'none' }}>{Array.from({ length: 140 }, (_, i) => (
    <div key={i} style={{ position: 'absolute', left: `${rand(`g${f}-${i}-x`) * 100}%`, top: `${rand(`g${f}-${i}-y`) * 100}%`, width: 2, height: 2, background: 'rgba(255,255,255,0.09)' }} />))}</AbsoluteFill>);
};
export const Flash: React.FC<{ at: number; t: number; strength?: number }> = ({ at, t, strength = 0.85 }) => {
  const k = (t - at) / 0.1;
  return k < 0 || k > 1 ? null : <AbsoluteFill style={{ background: '#fff', opacity: (1 - k) * strength, pointerEvents: 'none' }} />;
};
export const Pill: React.FC<{ text: string; local: number; dur: number; x: number; y: number }> = ({ text, local, dur, x, y }) => {
  const s = overshoot(local, 0, 0.35) * (1 - ramp(local, dur - 0.25, dur));
  return (<div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%,-50%) scale(${s})`, padding: '14px 30px', borderRadius: 999, background: '#e9ddff', color: '#1a1030', fontFamily: 'Jost, Inter, sans-serif', fontWeight: 700, fontSize: 40, whiteSpace: 'nowrap' }}>{text}</div>);
};
export const Captions: React.FC<{ data: VideoData; t: number }> = ({ data, t }) => {
  const c = data.sentences.flatMap((s, i) => chunkSentence(s, data.sentenceTimes[i], data.sentenceTimes[i + 1])).find((x) => t >= x.from && t < x.to);
  if (!c) return null;
  const s = 1 + 0.08 * (1 - Math.min(1, (t - c.from) / 0.2)) * overshoot(t, c.from, 0.2);
  return (<div style={{ position: 'absolute', left: 0, right: 0, bottom: '9%', textAlign: 'center', padding: '0 60px' }}>
    <span style={{ display: 'inline-block', transform: `scale(${s})`, fontFamily: 'Jost, Inter, sans-serif', fontWeight: 800, fontSize: 62, color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,0.85)' }}>{c.text}</span></div>);
};

// Sound: voice (required), bed (ducks at hero moments), two phenomenon beds that follow the physical curves, then all cues.
const duck = (t: number, heroes: number[]) => 1 - 0.7 * Math.max(0, ...heroes.map((h) => Math.max(0, 1 - Math.abs(t - h) / 0.7)));
export const SoundTrack: React.FC<{ data: VideoData; curves: Record<string, Key[]>; heroes: number[] }> = ({ data, curves, heroes }) => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile(data.meta.voiceFile)} />
      <Audio src={staticFile(data.meta.bedFile)} loop loopVolumeCurveBehavior="extend" volume={(f: number) => 0.07 * duck(f / fps, heroes) * Math.min(1, (durationInFrames - f) / fps)} />
      <Audio src={staticFile('sfx/rip_bed.wav')} loop loopVolumeCurveBehavior="extend" volume={(f: number) => 0.11 * curveAt(curves.peel, f / fps)} />
      <Audio src={staticFile('sfx/hum.wav')} loop loopVolumeCurveBehavior="extend" volume={(f: number) => 0.08 * curveAt(curves.hum, f / fps)} />
      {(data.sfx ?? []).map((c, i) => (
        <Sequence key={i} from={Math.round(c.at * fps)} durationInFrames={Math.round(2 * fps)}><Audio src={staticFile(c.file)} volume={c.vol} playbackRate={c.rate ?? 1} /></Sequence>))}
    </>
  );
};
