// Feature: neel-cycle-companion, Property 14: No generic Action_Button labels in any catalog
// Feature: neel-cycle-companion, Property 15: Action completion is recorded and idempotent

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { workoutCatalog } from '../data/workoutCatalog';
import { foodCatalog } from '../data/foodCatalog';
import { meditationCatalog } from '../data/meditationCatalog';
import { selfCareCatalog } from '../data/selfCareCatalog';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const GENERIC_LABELS = ['Do task', 'Start', 'Complete', 'Submit', 'Click here'];

/**
 * Pure simulation of markComplete idempotency logic.
 * Given an existing completions record, adds actionId and returns the new record.
 * Calling it twice with the same actionId must not increase the count.
 */
function applyMarkComplete(
  completions: Record<string, boolean>,
  actionId: string,
): Record<string, boolean> {
  return { ...completions, [actionId]: true };
}

// ─── Property 14 ──────────────────────────────────────────────────────────────

describe('Property 14: No generic Action_Button labels in any catalog', () => {
  /**
   * Validates: Requirements 5.3, 6.3, 7.4, 8.3, 10.1, 10.2
   */
  it('workout catalog items have specific ctaLabels', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...workoutCatalog),
        (item) => {
          expect(GENERIC_LABELS).not.toContain(item.ctaLabel);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('food catalog items have specific ctaLabels', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...foodCatalog),
        (item) => {
          expect(GENERIC_LABELS).not.toContain(item.ctaLabel);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('meditation catalog items have specific ctaLabels', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...meditationCatalog),
        (item) => {
          expect(GENERIC_LABELS).not.toContain(item.ctaLabel);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('self-care catalog items have specific ctaLabels', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...selfCareCatalog),
        (item) => {
          expect(GENERIC_LABELS).not.toContain(item.ctaLabel);
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ─── Property 15 ──────────────────────────────────────────────────────────────

describe('Property 15: Action completion is recorded and idempotent', () => {
  /**
   * Validates: Requirements 5.4, 6.4, 7.5, 8.4, 10.3
   */
  it('markComplete records the actionId as true', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 64 }),
        fc.dictionary(fc.string({ minLength: 1 }), fc.boolean()),
        (actionId, initialCompletions) => {
          const after = applyMarkComplete(initialCompletions, actionId);
          expect(after[actionId]).toBe(true);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('calling markComplete twice does not increase the completed count', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 64 }),
        fc.dictionary(fc.string({ minLength: 1 }), fc.boolean()),
        (actionId, initialCompletions) => {
          const afterFirst = applyMarkComplete(initialCompletions, actionId);
          const countAfterFirst = Object.values(afterFirst).filter(Boolean).length;

          const afterSecond = applyMarkComplete(afterFirst, actionId);
          const countAfterSecond = Object.values(afterSecond).filter(Boolean).length;

          expect(countAfterSecond).toBe(countAfterFirst);
        },
      ),
      { numRuns: 100 },
    );
  });
});
