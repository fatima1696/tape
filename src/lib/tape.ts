import { clamp01 } from './motion';
// pure helpers for the peeling tape roll
export const ROLL_R = 1.2;
export const ROLL_SPEED = 0.7;                       // rad/s; the strip leaves the roll at ROLL_SPEED * ROLL_R units/s
export const PEEL_DIR: [number, number] = [0.9, 0.43];
export const PEEL_POINT: [number, number] = [ROLL_R * 0.43, -ROLL_R * 0.9];   // where the tangent matches PEEL_DIR
export const flicker = (t: number, times: number[], dur = 0.14) => {
  let m = 0;
  for (const ti of times) { const k = (t - ti) / dur; if (k >= 0 && k <= 1) m = Math.max(m, Math.pow(1 - k, 2)); }
  return clamp01(m);
};
// tangent check: peel direction is tangent to the roll at the peel point
export const tangentError = () => {
  const [px, py] = PEEL_POINT, [dx, dy] = PEEL_DIR;
  const dot = (px * dx + py * dy) / (Math.hypot(px, py) * Math.hypot(dx, dy));
  return Math.abs(dot);
};
