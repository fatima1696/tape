import React from 'react';
import { clamp01, overshoot, ramp } from '../lib/motion';
import { ARROWS, ARROW_STRIDE } from '../events/tapeEvents';

const AMBER = '#ffb84d', WHITE = '#f3f6ff', DIM = '#6f86b8';
// Flat 2D beat: the two surfaces separating (top), and "field vs gap" growing (bottom). Pure function of t.
export const FieldDiagram: React.FC<{ t: number; m2: number }> = ({ t, m2 }) => {
  const k = clamp01((t - 0.3) / 3.1), gap = 18 + 190 * (1 - Math.pow(1 - k, 2));          // "tiny, then widens fast"
  const topY = 330 - gap / 2 - 44, botY = 330 + gap / 2;
  const E = ramp(t, m2, m2 + 2.8);                                                           // field growth
  const xs = Array.from({ length: 7 }, (_, i) => 190 + i * 55);
  const OX = 110, OY = 960, W = 520, H = 300;
  const pts = Array.from({ length: 41 }, (_, i) => { const s = (i / 40) * E; return [OX + W * (i / 40) * E, OY - H * Math.pow(s, 1.4)] as const; });
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const head = pts[pts.length - 1];
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0 }} fontFamily="Jost, Inter, sans-serif">
      <rect x="150" y={topY} width="420" height="44" rx="6" fill={AMBER} opacity="0.9" />
      <rect x="150" y={botY} width="420" height="44" rx="6" fill={AMBER} opacity="0.9" />
      {xs.map((x, i) => (<g key={i}><text x={x} y={topY + 31} fontSize="30" fontWeight="800" fill="#1b1208" textAnchor="middle">+</text><text x={x} y={botY + 31} fontSize="34" fontWeight="800" fill="#1b1208" textAnchor="middle">−</text></g>))}
      {Array.from({ length: ARROWS }, (_, i) => {
        const s = overshoot(t, m2 + 0.1 + i * ARROW_STRIDE, 0.5) * (gap > 40 ? 1 : 0), x = 175 + i * (370 / (ARROWS - 1));
        const y1 = topY + 52, y2 = botY - 8, w = 2 + 7 * E;
        return s > 0 ? (<g key={i} opacity={Math.min(1, s)}><line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1) * Math.min(1, s)} stroke={WHITE} strokeWidth={w} /><polygon points={`${x - 7 - w},${y2 - 12} ${x + 7 + w},${y2 - 12} ${x},${y2}`} fill={WHITE} /></g>) : null;
      })}
      <text x="360" y="540" fontSize="34" fill={DIM} textAnchor="middle" opacity={ramp(t, 0.6, 1.2)}>gap</text>
      <line x1={600} y1={330 - gap / 2} x2={600} y2={330 + gap / 2} stroke={DIM} strokeWidth="3" />
      <text x="360" y="150" fontSize="40" fontWeight="700" fill={WHITE} textAnchor="middle">Two surfaces, pulled apart</text>
      <line x1={OX} y1={OY} x2={OX + W + 20} y2={OY} stroke={DIM} strokeWidth="3" /><line x1={OX} y1={OY} x2={OX} y2={OY - H - 20} stroke={DIM} strokeWidth="3" />
      <text x={OX + W / 2} y={OY + 44} fontSize="30" fill={DIM} textAnchor="middle">gap width</text>
      <text x={OX - 56} y={OY - H / 2} fontSize="30" fill={DIM} textAnchor="middle" transform={`rotate(-90 ${OX - 56} ${OY - H / 2})`}>electric field</text>
      {E > 0 && <path d={path} fill="none" stroke={AMBER} strokeWidth="6" strokeLinecap="round" />}
      {E > 0 && <circle cx={head[0]} cy={head[1]} r={11 + 3 * Math.sin(t * 8)} fill={WHITE} />}
    </svg>
  );
};
