import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { electronAt, type ElectronOpts } from '../lib/electrons';
import { clamp01 } from '../lib/motion';
import { rand } from '../lib/rng';

const RAYS = 5;
// Side-on cross-section of the gap. Left wall = positive surface, right wall = negative surface.
// Everything is a closed-form function of t (electrons) or of the same electron states (flashes, X-rays).
export const GapModel: React.FC<{ t: number; o: ElectronOpts; airVis: number; lightOn: number; position?: [number, number, number]; wallA?: string; wallB?: string }> = ({
  t, o, airVis, lightOn, position = [0, 0, 0], wallA = '#7a3b3b', wallB = '#2f4f86',
}) => {
  const eRef = useRef<THREE.InstancedMesh>(null), fRef = useRef<THREE.InstancedMesh>(null), aRef = useRef<THREE.InstancedMesh>(null), rRef = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => new THREE.Object3D(), []);
  const AIR = 70;
  useLayoutEffect(() => {
    const E = eRef.current, F = fRef.current, A = aRef.current, R = rRef.current;
    if (!E || !F || !A || !R) return;
    for (let i = 0; i < o.n; i++) {
      const s = electronAt(i, t, o);
      const hide = !s || (s.outcome === 'arrive' && s.age > 0.9);
      if (!s || hide) { d.position.set(0, -80, 0); d.scale.setScalar(0.0001); } else { d.position.set(s.x, s.y, s.z); d.scale.set(0.07 * (1 + 4 * s.speed), 0.07, 0.07); }
      d.updateMatrix(); E.setMatrixAt(i, d.matrix);
      // flash on an air collision (only once the light is on)
      if (s && s.outcome === 'hit' && s.flash > 0.01 && lightOn > 0) { d.position.set(s.x, s.y, s.z); d.scale.setScalar(0.08 + 0.5 * s.flash * lightOn); } else { d.position.set(0, -80, 0); d.scale.setScalar(0.0001); }
      d.updateMatrix(); F.setMatrixAt(i, d.matrix);
      // X-rays: a fan of rays leaves the impact point, grows, then dies (symbolic: real X-rays are invisible)
      const f = s && s.outcome === 'xray' && s.age >= 0.7 ? clamp01((s.age - 0.7) / 0.3) : -1;
      for (let j = 0; j < RAYS; j++) {
        const L = f >= 0 ? 1.3 * Math.sin(Math.PI * f) : 0, a = (j - (RAYS - 1) / 2) * 0.55 + (rand(`ray${i}${j}`) - 0.5) * 0.2;
        if (L > 0.01 && s) { d.position.set(s.stopX + Math.cos(a) * (L / 2 + 0.1), s.y + Math.sin(a) * (L / 2 + 0.1), s.z); d.rotation.set(0, 0, a); d.scale.set(L, 1, 1); }
        else { d.position.set(0, -80, 0); d.rotation.set(0, 0, 0); d.scale.setScalar(0.0001); }
        d.updateMatrix(); R.setMatrixAt(i * RAYS + j, d.matrix); d.rotation.set(0, 0, 0);
      }
    }
    for (let k = 0; k < AIR; k++) {
      const x = o.xL + 0.15 + (o.xR - o.xL - 0.3) * rand(`ax${k}`), y = o.yMin + (o.yMax - o.yMin) * rand(`ay${k}`);
      d.position.set(x + 0.06 * Math.sin(t * 3 + k), y + 0.06 * Math.cos(t * 2.4 + k), (rand(`az${k}`) - 0.5) * o.zRange);
      d.scale.setScalar(0.06 * airVis + 0.0001); d.updateMatrix(); A.setMatrixAt(k, d.matrix);
    }
    for (const m of [E, F, A, R]) m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group position={position}>
      <mesh position={[o.xL - 0.2, 0, 0]}><boxGeometry args={[0.4, 4.4, 1.6]} /><meshStandardMaterial color={wallA} roughness={0.5} /></mesh>
      <mesh position={[o.xR + 0.2, 0, 0]}><boxGeometry args={[0.4, 4.4, 1.6]} /><meshStandardMaterial color={wallB} roughness={0.5} /></mesh>
      <instancedMesh ref={eRef} args={[undefined, undefined, o.n]}><sphereGeometry args={[1, 10, 10]} /><meshStandardMaterial color="#fff6c8" emissive="#ffe27a" emissiveIntensity={1.6} /></instancedMesh>
      <instancedMesh ref={fRef} args={[undefined, undefined, o.n]}><sphereGeometry args={[1, 14, 14]} /><meshBasicMaterial color="#8fd0ff" transparent opacity={0.8} blending={2} depthWrite={false} /></instancedMesh>
      <instancedMesh ref={aRef} args={[undefined, undefined, AIR]}><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color="#7e8fb0" transparent opacity={0.7} /></instancedMesh>
      <instancedMesh ref={rRef} args={[undefined, undefined, o.n * RAYS]}><boxGeometry args={[1, 0.03, 0.03]} /><meshBasicMaterial color="#efe3ff" /></instancedMesh>
    </group>
  );
};
