import type React from 'react';
import type { SceneProps } from '../lib/types';
import { TapeHook, TapeCharge, TapeField, TapeSpark, TapeVacuum, TapeOutro } from './TapeScenes';
export const registry: Record<string, React.FC<SceneProps>> = { TapeHook, TapeCharge, TapeField, TapeSpark, TapeVacuum, TapeOutro };
