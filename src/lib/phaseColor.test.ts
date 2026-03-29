import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { getPhaseColor } from './phaseColor';
import type { Phase } from '../types';

const phases: Phase[] = ['Menstruation', 'Follicular', 'Ovulation', 'Luteal'];
const phaseArb = fc.constantFrom(...phases);

describe('getPhaseColor', () => {
  // Feature: neel-cycle-companion, Property 19: Phase color mapping is total and injective
  it('Property 19: Phase color mapping is total and injective', () => {
    // Validates: Requirements 3.1

    // Totality: every phase returns a non-empty hex color string
    fc.assert(
      fc.property(phaseArb, (phase) => {
        const color = getPhaseColor(phase);
        expect(color).toBeTruthy();
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }),
      { numRuns: 100 }
    );

    // Injectivity: distinct phases map to distinct colors
    fc.assert(
      fc.property(phaseArb, phaseArb, (phaseA, phaseB) => {
        if (phaseA !== phaseB) {
          expect(getPhaseColor(phaseA)).not.toBe(getPhaseColor(phaseB));
        }
      }),
      { numRuns: 100 }
    );
  });
});
