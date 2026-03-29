import type { Phase } from '../types';

const PHASE_COLORS: Record<Phase, string> = {
  Menstruation: '#FFD6E0',
  Follicular:   '#D6EEFF',
  Ovulation:    '#D6EFDF',
  Luteal:       '#E6DEFF',
};

export function getPhaseColor(phase: Phase): string {
  return PHASE_COLORS[phase];
}
