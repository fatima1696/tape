import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { lerp, ramp } from '../lib/motion';
import { rand } from '../lib/rng';
import { TapeRoll } from './TapeRoll';

const N = 120;
// Glass jar on a bench with a pump pipe. Air molecules drain out of the jar; the blue glow dies with them.
export const BellJar: React.FC<{ t: number; drainStart: number; angle: number }> = ({ t, drainStart, angle }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    for (let i = 0; i < N; i++) {
      const r = 1.15 * Math.sqrt(rand(`jr${i}`)), a = rand(`ja${i}`) * 6.283, y = 0.25 + 2.0 * rand(`jy${i}`);
      const tx = drainStart + 1.7 * rand(`jt${i}`), q = ramp(t, tx, tx + 0.6), gone = ramp(t, tx + 0.45, tx + 0.7);
      const w = 0.05 * Math.sin(t * 4 + i);
      d.position.set(lerp(Math.cos(a) * r + w, 2.5, q), lerp(y + w, 0.2, q), lerp(Math.sin(a) * r, 0, q));
      d.scale.setScalar(0.06 * (1 - gone) + 0.0001); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  const air = 1 - ramp(t, drainStart, drainStart + 2.0);
  return (
    <group>
      <mesh position={[0, -0.05, 0]}><boxGeometry args={[7, 0.1, 4]} /><meshStandardMaterial color="#17141d" roughness={0.6} /></mesh>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[1.55, 1.6, 0.1, 40]} /><meshStandardMaterial color="#59536b" metalness={0.5} roughness={0.35} /></mesh>
      <mesh position={[0, 1.35, 0]}><cylinderGeometry args={[1.4, 1.4, 2.6, 40, 1, true]} /><meshStandardMaterial color="#cdbff0" transparent opacity={0.14} side={2} /></mesh>
      <mesh position={[0, 2.65, 0]}><sphereGeometry args={[1.4, 40, 20, 0, 6.283, 0, 1.5708]} /><meshStandardMaterial color="#cdbff0" transparent opacity={0.14} side={2} /></mesh>
      <mesh position={[1.9, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 1.5, 12]} /><meshStandardMaterial color="#8d86a3" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[3.0, 0.35, 0]}><boxGeometry args={[0.9, 0.7, 0.9]} /><meshStandardMaterial color="#3a3550" /></mesh>
      <TapeRoll angle={angle} glow={0.9 * air} flick={0} scale={0.5} position={[0, 1.3, 0]} />
      <instancedMesh ref={ref} args={[undefined, undefined, N]}><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color="#9fb0d6" transparent opacity={0.75} /></instancedMesh>
    </group>
  );
};
