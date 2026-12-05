import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { rand } from '../lib/rng';

export const Dust: React.FC<{ t: number; count?: number; seed?: string; color?: string; spread?: [number, number, number] }> = ({ t, count = 60, seed = 'dust', color = '#cfe4ff', spread = [9, 5, 7] }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    for (let i = 0; i < count; i++) {
      const x = (rand(`${seed}-${i}-x`) - 0.5) * spread[0], z = (rand(`${seed}-${i}-z`) - 0.5) * spread[2] - 1;
      const y = ((rand(`${seed}-${i}-y`) * spread[1] + t * (0.12 + 0.2 * rand(`${seed}-${i}-v`))) % spread[1]) - spread[1] * 0.5;
      dummy.position.set(x + Math.sin(t * 0.6 + i) * 0.15, y, z);
      dummy.scale.setScalar(0.012 + 0.02 * rand(`${seed}-${i}-s`));
      dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.4} />
    </instancedMesh>
  );
};
