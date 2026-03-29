import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { computeDailyProgress } from './progress';

describe('computeDailyProgress', () => {
  // Feature: neel-cycle-companion, Property 16: Daily progress formula correctness
  it('Property 16: Daily progress formula correctness', () => {
    // Validates: Requirements 12.1

    // When total is 0, result must be 0
    fc.assert(
      fc.property(
        fc.dictionary(fc.string(), fc.boolean()),
        (completions) => {
          expect(computeDailyProgress(completions, 0)).toBe(0);
        }
      ),
      { numRuns: 100 }
    );

    // For any n completed out of total, result must be Math.round((n / total) * 100)
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50 }).chain((total) =>
          fc.tuple(
            fc.constant(total),
            fc.array(fc.boolean(), { minLength: total, maxLength: total })
          )
        ),
        ([total, booleans]) => {
          const completions: Record<string, boolean> = {};
          booleans.forEach((val, i) => {
            completions[`action-${i}`] = val;
          });
          const n = booleans.filter(Boolean).length;
          const expected = Math.round((n / total) * 100);
          expect(computeDailyProgress(completions, total)).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });
});
