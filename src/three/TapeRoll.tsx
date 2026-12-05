import React from 'react';
import { PEEL_DIR, PEEL_POINT, ROLL_R } from '../lib/tape';

const STRIP_L = 3.4;
// Translucent roll + peeling strip + a blue glow line exactly at the peel line. `angle` unwinds the roll (counter-clockwise).
export const TapeRoll: React.FC<{ angle: number; glow: number; flick: number; scale?: number; position?: [number, number, number] }> = ({ angle, glow, flick, scale = 1, position = [0, 0, 0] }) => {
  const stripAngle = Math.atan2(PEEL_DIR[1], PEEL_DIR[0]);
  const bright = glow * (0.45 + 1.6 * flick);
  return (
    <group scale={[scale, scale, scale]} position={position}>
      <group rotation={[0, 0, angle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[ROLL_R, ROLL_R, 1, 48]} /><meshStandardMaterial color="#d9a441" transparent opacity={0.8} roughness={0.3} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.55, 0.55, 1.02, 32]} /><meshStandardMaterial color="#8b6b3d" /></mesh>
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} position={[0, 0, 0.52]} rotation={[0, 0, (k * Math.PI) / 4]}><boxGeometry args={[1.0, 0.07, 0.02]} /><meshStandardMaterial color="#3a2a14" /></mesh>
        ))}
      </group>
      <group position={[PEEL_POINT[0], PEEL_POINT[1], 0]} rotation={[0, 0, stripAngle]}>
        <mesh position={[STRIP_L / 2, 0, 0]}><boxGeometry args={[STRIP_L, 0.014, 1]} /><meshStandardMaterial color="#e6b955" transparent opacity={0.72} roughness={0.25} /></mesh>
      </group>
      <mesh position={[PEEL_POINT[0], PEEL_POINT[1], 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.05, 10]} /><meshBasicMaterial color="#7fd0ff" transparent opacity={Math.min(1, bright)} />
      </mesh>
      <mesh position={[PEEL_POINT[0], PEEL_POINT[1], 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 1.1, 16]} /><meshBasicMaterial color="#4aa8ff" transparent opacity={0.22 * Math.min(1.5, bright)} blending={2} depthWrite={false} />
      </mesh>
    </group>
  );
};
