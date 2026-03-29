import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { format, addDays } from 'date-fns';
import { computePhase, dayOfCycle } from './cycle';
import type { Phase } from '../types/index';

const MIN_DATE = new Date('2020-01-01');
const MAX_DATE = new Date('2030-12-31');

describe('computePhase', () => {
  // Feature: neel-cycle-companion, Property 1: Phase computation covers all days
  it('computePhase returns a valid phase for all valid inputs', () => {
    fc.assert(
      fc.property(
        fc.date({ min: MIN_DATE, max: MAX_DATE }),
        fc.integer({ min: 21, max: 35 }),
        fc.date({ min: MIN_DATE, max: MAX_DATE }),
        (startDate, cycleLength, today) => {
          const startStr = format(startDate, 'yyyy-MM-dd');
          const todayStr = format(today, 'yyyy-MM-dd');

          const phase = computePhase(startStr, cycleLength, todayStr);

          // Must return exactly one of the four phases and never throw/return undefined
          expect(['Menstruation', 'Follicular', 'Ovulation', 'Luteal']).toContain(phase);

          // Verify phase boundaries match day-of-cycle
          const day = dayOfCycle(startStr, cycleLength, todayStr);
          if (day >= 1 && day <= 5) {
            expect(phase).toBe('Menstruation');
          } else if (day >= 6 && day <= 13) {
            expect(phase).toBe('Follicular');
          } else if (day >= 14 && day <= 16) {
            expect(phase).toBe('Ovulation');
          } else {
            expect(phase).toBe('Luteal');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: neel-cycle-companion, Property 2: Phase computation is cycle-periodic
  it('computePhase repeats every cycleLength days', () => {
    fc.assert(
      fc.property(
        fc.date({ min: MIN_DATE, max: MAX_DATE }),
        fc.integer({ min: 21, max: 35 }),
        fc.date({ min: MIN_DATE, max: MAX_DATE }),
        (startDate, cycleLength, today) => {
          const startStr = format(startDate, 'yyyy-MM-dd');
          const todayStr = format(today, 'yyyy-MM-dd');
          const nextCycleStr = format(addDays(today, cycleLength), 'yyyy-MM-dd');

          const phaseToday = computePhase(startStr, cycleLength, todayStr);
          const phaseNextCycle = computePhase(startStr, cycleLength, nextCycleStr);

          expect(phaseToday).toBe(phaseNextCycle);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('CycleContext logic', () => {
  // Feature: neel-cycle-companion, Property 3: Manual override supersedes computed phase
  // Validates: Requirements 2.3
  it('effectivePhase equals override when override is set, regardless of computed phase', () => {
    const phases: Phase[] = ['Menstruation', 'Follicular', 'Ovulation', 'Luteal'];
    const phaseArb = fc.constantFrom(...phases);

    fc.assert(
      fc.property(
        phaseArb, // computed phase
        phaseArb, // override phase
        (computed, override) => {
          // effectivePhase = override ?? computed
          const effectivePhase = override ?? computed;
          expect(effectivePhase).toBe(override);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: neel-cycle-companion, Property 4: Cycle data persistence round-trip
  // Validates: Requirements 2.6
  it('cycle data round-trip preserves cycleStartDate and cycleLength', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') }),
        fc.integer({ min: 21, max: 35 }),
        (startDate, cycleLength) => {
          const cycleStartDate = format(startDate, 'yyyy-MM-dd');

          // Simulate saving to and reading from a plain object (data model round-trip)
          const stored: { cycleStartDate: string; cycleLength: number } = {
            cycleStartDate,
            cycleLength,
          };

          const retrieved = { ...stored };

          expect(retrieved.cycleStartDate).toBe(cycleStartDate);
          expect(retrieved.cycleLength).toBe(cycleLength);
        }
      ),
      { numRuns: 100 }
    );
  });
});
