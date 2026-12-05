import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { clamp01, lerp, overshoot, smooth } from '../lib/motion';
import { rand } from '../lib/rng';
import { HOPS, HOP_DUR, hopStart } from '../events/tapeEvents';

const mixHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], k)).toString(16).padStart(2, '0')).join('');
};
const SP = 0.3, NX = 6, NL = 3;
const Lattice: React.FC<{ t: number; gap: number; dir: 1 | -1; color: string }> = ({ t, gap, dir, color }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    let n = 0;
    for (let l = 0; l < NL; l++) for (let ix = 0; ix < NX; ix++) for (let iz = 0; iz < NX; iz++) {
      const w = 0.012 * Math.sin(t * 6 + n);                                   // thermal wobble
      dummy.position.set((ix - 2.5) * SP + w, dir * (gap / 2 + 0.1 + l * SP), (iz - 2.5) * SP + w);
      dummy.scale.setScalar(0.1); dummy.updateMatrix(); m.setMatrixAt(n++, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (<instancedMesh ref={ref} args={[undefined, undefined, NL * NX * NX]}><sphereGeometry args={[1, 14, 14]} /><meshStandardMaterial color={color} roughness={0.35} /></instancedMesh>);
};

const Electrons: React.FC<{ t: number; gap: number; m3: number }> = ({ t, gap, m3 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    for (let i = 0; i < HOPS; i++) {
      const u = clamp01((t - hopStart(i, m3)) / HOP_DUR), e = smooth(u);
      dummy.position.set((rand(`hx${i}`) - 0.5) * 1.5, lerp(gap / 2 + 0.02, -(gap / 2 + 0.02), e), (rand(`hz${i}`) - 0.5) * 1.5);
      dummy.scale.set(0.07, 0.07 * (1 + 2 * Math.sin(Math.PI * u)), 0.07);      // stretches while in flight
      dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (<instancedMesh ref={ref} args={[undefined, undefined, HOPS]}><sphereGeometry args={[1, 10, 10]} /><meshStandardMaterial color="#fff3a0" emissive="#ffd84a" emissiveIntensity={1.4} /></instancedMesh>);
};

// "+" and "-" built from boxes, so they sit in the 3D scene at a known place
const Sign: React.FC<{ plus: boolean; s: number; color: string; position: [number, number, number] }> = ({ plus, s, color, position }) => (
  <group position={position} scale={[s, s, s]}>
    <mesh><boxGeometry args={[0.5, 0.11, 0.05]} /><meshBasicMaterial color={color} /></mesh>
    {plus && <mesh><boxGeometry args={[0.11, 0.5, 0.05]} /><meshBasicMaterial color={color} /></mesh>}
  </group>
);

export const AtomSlabs: React.FC<{ t: number; gap: number; tint: number; m3: number; m4: number }> = ({ t, gap, tint, m3, m4 }) => (
  <group>
    <Lattice t={t} gap={gap} dir={1} color={mixHex('#9aa0d0', '#ff6b6b', tint)} />
    <Lattice t={t} gap={gap} dir={-1} color={mixHex('#9aa0d0', '#5aa0ff', tint)} />
    <Electrons t={t} gap={gap} m3={m3} />
    <Sign plus s={overshoot(t, m4 + 0.3, 0.5)} color="#ff8a8a" position={[1.5, gap / 2 + 0.5, 0.2]} />
    <Sign plus={false} s={overshoot(t, m4 + 0.6, 0.5)} color="#7fb6ff" position={[1.5, -(gap / 2 + 0.5), 0.2]} />
  </group>
);
