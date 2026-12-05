import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeStage } from '../three/ThreeStage';
import { TapeRoll } from '../three/TapeRoll';
import { AtomSlabs } from '../three/AtomSlabs';
import { GapModel } from '../three/GapModel';
import { BellJar } from '../three/BellJar';
import { Dust } from '../three/Particles';
import { Backdrop, GridBg, Vignette, Flash, Grain } from '../components/Layers';
import { FieldDiagram } from '../components/Diagram';
import { ramp } from '../lib/motion';
import { mark } from '../lib/timing';
import { flicker, PEEL_POINT, ROLL_SPEED } from '../lib/tape';
import { totalFlash } from '../lib/electrons';
import type { CamKey3D } from '../lib/camera';
import type { SceneParams, SceneProps } from '../lib/types';
import { CAM0, hookEvents, chargeEvents, fieldEvents, sparkEvents, vacuumEvents, outroEvents, hookFlashTimes, outroFlashTimes, sparkOpts, vacuumOpts, lightOn } from '../events/tapeEvents';

const useT = (p: SceneParams) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps - p.lead; };   // negative during the crossfade lead-in
export const events = { hook: hookEvents, charge: chargeEvents, field: fieldEvents, spark: sparkEvents, vacuum: vacuumEvents, outro: outroEvents };
const BLUE = '#5ac8ff';

// ---- 1. exterior / macro: dark room, tape peeling, blue light on the peel line (lines 1-2) ----
export const TapeHook: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 4.3);
  const glow = 0.25 * ramp(t, 1.5, 3.0) + 0.75 * ramp(t, m2, m2 + 0.9), fl = flicker(t, hookFlashTimes(params));
  const keys: CamKey3D[] = [CAM0, { t: m2, pos: [1.6, -1.0, 2.6], look: [0.5, -1.05, 0], fov: 24 }, { t: params.length, pos: [2.0, -0.9, 3.2], look: [0.5, -1.0, 0], fov: 26 }];
  return (
    <AbsoluteFill>
      <Backdrop css={`radial-gradient(circle at 60% 60%, hsl(215 60% ${3 + 9 * glow}%), #01030a 75%)`} />
      <ThreeStage keys={keys} t={t} drift={0.15} ambient={0.12} key1={0.15} point={{ pos: [PEEL_POINT[0] + 0.2, PEEL_POINT[1] + 0.3, 0.9], color: BLUE, intensity: glow * (1.5 + 8 * fl) }}>
        <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#0b1018" roughness={0.5} /></mesh>
        <TapeRoll angle={ROLL_SPEED * t} glow={glow} flick={fl} />
        <Dust t={t} color="#9fd0ff" count={50} />
      </ThreeStage>
      <Vignette /><Grain />
    </AbsoluteFill>
  );
};

// ---- 2. molecular / micro: clinging, pulling apart, charge moves, + and - (lines 3-6) ----
export const TapeCharge: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3.1), m3 = mark(params.marks, 3, 5.9), m4 = mark(params.marks, 4, 9.8);
  const gap = 0.02 + 1.2 * ramp(t, m2, m2 + 1.4), tint = ramp(t, m4, m4 + 0.8);
  const keys: CamKey3D[] = [
    { t: 0, pos: [3, 1.0, 5.6], look: [0, 0, 0], fov: 34 }, { t: m2, pos: [2.0, 0.2, 5.0], look: [0, 0, 0], fov: 34 },
    { t: m3, pos: [3.2, -0.4, 5.4], look: [0, 0, 0], fov: 34 }, { t: m4, pos: [-2.6, 0.8, 5.8], look: [0, 0, 0], fov: 34 }, { t: params.length, pos: [-1.5, 1.2, 6.2], look: [0, 0, 0], fov: 34 },
  ];
  return (
    <AbsoluteFill>
      <Backdrop css="radial-gradient(circle at 50% 45%, #2a1650, #090618 78%)" /><GridBg color="rgba(120,255,230,0.06)" />
      <ThreeStage keys={keys} t={t} drift={0.2} ambient={0.55} key1={1.0} point={{ pos: [0, 0, 2.5], color: '#5ae6d2', intensity: 3 }}>
        <AtomSlabs t={t} gap={gap} tint={tint} m3={m3} m4={m4} />
        <Dust t={t} seed="d2" color="#b9a8ff" count={40} />
      </ThreeStage>
      <Vignette />
    </AbsoluteFill>
  );
};

// ---- 3. diagram / flat 2D: gap widens, field grows (lines 7-8) ----
export const TapeField: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3.9);
  return (
    <AbsoluteFill>
      <Backdrop css="#0b1630" /><GridBg color="rgba(120,160,255,0.10)" size={40} />
      <FieldDiagram t={t} m2={m2} />
    </AbsoluteFill>
  );
};

// ---- 4. gap cross-section: electrons accelerate, hit air, air flashes, repeats (lines 9-12) ----
export const TapeSpark: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3.9), m3 = mark(params.marks, 3, 7);
  const o = sparkOpts(params), on = lightOn(params, t), fl = totalFlash(t, o) * on;
  const keys: CamKey3D[] = [
    { t: 0, pos: [0, 0.4, 9], look: [0, 0, 0], fov: 40 }, { t: m2, pos: [1.5, 0.5, 8.3], look: [0, 0, 0], fov: 40 },
    { t: m3, pos: [-1.6, 0.3, 7.2], look: [0, 0, 0], fov: 36 }, { t: params.length, pos: [0.8, 0.2, 8.4], look: [0, 0, 0], fov: 38 },
  ];
  return (
    <AbsoluteFill>
      <Backdrop css={`radial-gradient(circle at 50% 50%, hsl(220 35% ${10 + 10 * fl}%), #05070d 80%)`} />
      <ThreeStage keys={keys} t={t} drift={0.2} ambient={0.4} key1={0.7} point={{ pos: [0, 0, 2], color: BLUE, intensity: 1 + 10 * fl }}>
        <GapModel t={t} o={o} airVis={ramp(t, m2 - 0.3, m2)} lightOn={on} />
        <Dust t={t} seed="d4" color="#8fb0ff" count={40} />
      </ThreeStage>
      <Vignette /><Flash at={m3 + 0.05} t={t} strength={0.25} />
    </AbsoluteFill>
  );
};

// ---- 5. vacuum chamber: air pumped out, glow dies; cut to the gap, electrons at full speed, X-rays (lines 13-14) ----
export const TapeVacuum: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m1 = mark(params.marks, 1, 0), m2 = mark(params.marks, 2, 3.9);
  const o = vacuumOpts(), X = 20;
  const keys: CamKey3D[] = [
    { t: 0, pos: [3.2, 1.8, 5.2], look: [0, 1.0, 0], fov: 34 }, { t: m2 - 0.3, pos: [-2.4, 2.2, 5.5], look: [0, 1.0, 0], fov: 34 },
    { t: m2 - 0.02, pos: [-2.4, 2.2, 5.5], look: [0, 1.0, 0], fov: 34 },                                              // hard cut: the jump takes < 1 frame
    { t: m2, pos: [X, 0.3, 8.6], look: [X, 0, 0], fov: 40 }, { t: params.length, pos: [X + 0.6, 0.4, 7.2], look: [X, 0, 0], fov: 36 },
  ];
  const incut = t >= m2;
  return (
    <AbsoluteFill>
      <Backdrop css={incut ? 'radial-gradient(circle at 50% 50%, #1d1830, #040309 80%)' : 'linear-gradient(#26222f, #0b0912)'} />
      <ThreeStage keys={keys} t={t} drift={0.2} ambient={0.45} key1={0.9} point={{ pos: incut ? [X, 0, 2] : [0, 2, 3], color: '#e2d6ff', intensity: incut ? 5 : 2 }}>
        <BellJar t={t} drainStart={m1 + 0.3} angle={ROLL_SPEED * t} />
        <GapModel t={t} o={o} airVis={0} lightOn={0} position={[X, 0, 0]} wallA="#5a5368" wallB="#3b3a5c" />
      </ThreeStage>
      <Vignette /><Flash at={m2} t={t} strength={0.7} />
    </AbsoluteFill>
  );
};

// ---- 6. exterior again: pull back to the first frame (line 15) ----
export const TapeOutro: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), fl = flicker(t, outroFlashTimes(params));
  const keys: CamKey3D[] = [{ t: 0, pos: [1.6, -1.0, 2.6], look: [0.5, -1.05, 0], fov: 24 }, { ...CAM0, t: params.length }];
  return (
    <AbsoluteFill>
      <Backdrop css={`radial-gradient(circle at 60% 60%, hsl(215 60% ${12}%), #01030a 75%)`} />
      <ThreeStage keys={keys} t={t} drift={0.1} ambient={0.14} key1={0.18} point={{ pos: [PEEL_POINT[0] + 0.2, PEEL_POINT[1] + 0.3, 0.9], color: BLUE, intensity: 1.5 + 8 * fl }}>
        <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#0b1018" roughness={0.5} /></mesh>
        <TapeRoll angle={ROLL_SPEED * (t + 20)} glow={1} flick={fl} />
        <Dust t={t} color="#9fd0ff" count={50} seed="d6" />
      </ThreeStage>
      <Vignette /><Grain />
    </AbsoluteFill>
  );
};
