import React, { useLayoutEffect } from 'react';
import { useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import { samplePath3D, type CamKey3D } from '../lib/camera';

// Camera is set in a layout effect + invalidate(), never in the render body and never with useFrame.
const CameraRig: React.FC<{ pos: number[]; look: number[]; fov: number }> = ({ pos, look, fov }) => {
  const { camera, invalidate } = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(pos[0], pos[1], pos[2]); c.fov = fov; c.lookAt(look[0], look[1], look[2]); c.updateProjectionMatrix(); invalidate();
  });
  return null;
};
export type StageLight = { pos: [number, number, number]; color: string; intensity: number };

// 3 real lights (key, rim, one point light the scene drives from its own events) + ambient.
export const ThreeStage: React.FC<{ keys: CamKey3D[]; t: number; drift?: number; ambient?: number; key1?: number; point: StageLight; children: React.ReactNode }> = ({
  keys, t, drift = 0.25, ambient = 0.35, key1 = 0.8, point, children,
}) => {
  const { width, height } = useVideoConfig();
  const cam = samplePath3D(keys, t, drift);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: cam.fov, position: cam.pos, near: 0.1, far: 80 }}>
      <CameraRig pos={cam.pos} look={cam.look} fov={cam.fov} />
      <ambientLight intensity={ambient} />
      <directionalLight position={[4, 6, 5]} intensity={key1} />
      <directionalLight position={[-5, 3, -4]} intensity={0.3} color="#8fb8ff" />
      <pointLight position={point.pos} intensity={point.intensity} color={point.color} distance={9} />
      {children}
    </ThreeCanvas>
  );
};
