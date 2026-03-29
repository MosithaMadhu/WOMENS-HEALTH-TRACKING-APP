// Feature: neel-cycle-companion, Property 10: Self-care filter respects phase
// Feature: neel-cycle-companion, Property 11: Custom self-care routine round-trip

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { filterSelfCare } from './filter';
import { selfCareCatalog } from '../../data/selfCareCatalog';
import type { Phase } from '../../types/index';

const phaseArb = fc.constantFrom<Phase>('Menstruation', 'Follicular', 'Ovulation', 'Luteal');

// Arbitrary for a non-empty custom routine string
const routineArb = fc.string({ minLength: 1, maxLength: 40 }).filter(s => s.trim().length > 0);

describe('filterSelfCare', () => {
  it('Property 10: every non-custom item returned includes the requested phase', () => {
    // Validates: Requirements 8.1
    fc.assert(
      fc.property(phaseArb, (phase) => {
        const results = filterSelfCare(selfCareCatalog, phase, { selfCareRoutines: [] });

        for (const item of results) {
          if (!item.isCustom) {
            expect(item.phases).toContain(phase);
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  it('Property 11: every custom routine added to the profile appears in the filter results', () => {
    // Validates: Requirements 8.5
    fc.assert(
      fc.property(
        phaseArb,
        fc.array(routineArb, { minLength: 1, maxLength: 5 }),
        (phase, routines) => {
          const results = filterSelfCare(selfCareCatalog, phase, { selfCareRoutines: routines });

          const customNames = results
            .filter(item => item.isCustom)
            .map(item => item.name);

          for (const routine of routines) {
            expect(customNames).toContain(routine);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
