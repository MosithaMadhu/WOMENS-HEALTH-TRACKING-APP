// Feature: neel-cycle-companion, Property 9: Meditation filter respects phase and duration range

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { filterMeditations } from './filter';
import { meditationCatalog } from '../../data/meditationCatalog';
import type { Phase } from '../../types/index';

const phaseArb = fc.constantFrom<Phase>('Menstruation', 'Follicular', 'Ovulation', 'Luteal');

const PHASE_DURATION_RANGE: Record<Phase, { min: number; max: number }> = {
  Menstruation: { min: 5, max: 10 },
  Follicular:   { min: 5, max: 7  },
  Ovulation:    { min: 2, max: 3  },
  Luteal:       { min: 7, max: 10 },
};

describe('filterMeditations', () => {
  it('Property 9: every returned item includes the requested phase and has durationMinutes within the phase range', () => {
    // Validates: Requirements 7.1, 7.2
    fc.assert(
      fc.property(phaseArb, (phase) => {
        const results = filterMeditations(meditationCatalog, phase);
        const { min, max } = PHASE_DURATION_RANGE[phase];

        for (const item of results) {
          // (a) item must include the requested phase
          expect(item.phases).toContain(phase);

          // (b) item duration must be within the phase-specific range (inclusive)
          expect(item.durationMinutes).toBeGreaterThanOrEqual(min);
          expect(item.durationMinutes).toBeLessThanOrEqual(max);
        }
      }),
      { numRuns: 100 }
    );
  });
});
