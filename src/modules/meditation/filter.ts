import type { MeditationItem, Phase } from '../../types/index';

/** Duration range (inclusive) per phase, in minutes. */
const PHASE_DURATION_RANGE: Record<Phase, { min: number; max: number }> = {
  Menstruation: { min: 5, max: 10 },
  Follicular:   { min: 5, max: 7  },
  Ovulation:    { min: 2, max: 3  },
  Luteal:       { min: 7, max: 10 },
};

/**
 * Filter meditation catalog items by phase and enforce the phase-specific
 * duration range. Returns items where:
 *   - item.phases includes the given phase, AND
 *   - item.durationMinutes is within [min, max] for that phase (inclusive).
 */
export function filterMeditations(
  catalog: MeditationItem[],
  phase: Phase
): MeditationItem[] {
  const { min, max } = PHASE_DURATION_RANGE[phase];
  return catalog.filter(
    item =>
      item.phases.includes(phase) &&
      item.durationMinutes >= min &&
      item.durationMinutes <= max
  );
}
