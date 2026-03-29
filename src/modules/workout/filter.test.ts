import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { filterWorkouts } from './filter';
import { workoutCatalog } from '../../data/workoutCatalog';
import type { Phase, FitnessGoal, ExperienceLevel } from '../../types/index';

const phaseArb = fc.constantFrom<Phase>('Menstruation', 'Follicular', 'Ovulation', 'Luteal');
const fitnessGoalArb = fc.constantFrom<FitnessGoal>('Strength', 'WeightLoss', 'PCODReversal', 'Endurance');
const experienceLevelArb = fc.constantFrom<ExperienceLevel>('Beginner', 'Intermediate', 'Expert');

describe('filterWorkouts', () => {
  // Feature: neel-cycle-companion, Property 5: Workout filter respects phase, goal, and experience level
  it('Property 5: every returned item matches phase, experienceLevel, and fitnessGoal (or isLowImpact for PCODReversal)', () => {
    // Validates: Requirements 5.1, 5.2, 5.6
    fc.assert(
      fc.property(
        phaseArb,
        fitnessGoalArb,
        experienceLevelArb,
        (phase, fitnessGoal, experienceLevel) => {
          const results = filterWorkouts(workoutCatalog, phase, { experienceLevel, fitnessGoal });

          // All returned items must always include the requested phase (applies to primary + fallback)
          for (const item of results) {
            expect(item.phases).toContain(phase);
          }

          // Compute how many primary items (phase + level + goal) exist in the catalog.
          // Primary items are those that would be returned without fallback.
          // Only assert full filter compliance on the first `primaryCount` items in the result,
          // since fallback items only guarantee phase match (per Requirement 5.5).
          let primaryItems;
          if (fitnessGoal === 'PCODReversal') {
            const phaseLevel = workoutCatalog.filter(
              item => item.phases.includes(phase) && item.experienceLevels.includes(experienceLevel)
            );
            const lowImpact = phaseLevel.filter(item => item.isLowImpact);
            const lowImpactIds = new Set(lowImpact.map(item => item.id));
            const pcodGoal = phaseLevel.filter(
              item => !lowImpactIds.has(item.id) && item.fitnessGoals.includes('PCODReversal')
            );
            primaryItems = [...lowImpact, ...pcodGoal];
          } else {
            primaryItems = workoutCatalog.filter(
              item =>
                item.phases.includes(phase) &&
                item.experienceLevels.includes(experienceLevel) &&
                item.fitnessGoals.includes(fitnessGoal)
            );
          }

          // The first primaryItems.length results must satisfy the full filter contract
          const checkedItems = results.slice(0, primaryItems.length);
          for (const item of checkedItems) {
            expect(item.experienceLevels).toContain(experienceLevel);

            if (fitnessGoal === 'PCODReversal') {
              expect(
                item.isLowImpact || item.fitnessGoals.includes('PCODReversal')
              ).toBe(true);
            } else {
              expect(item.fitnessGoals).toContain(fitnessGoal);
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: neel-cycle-companion, Property 6: Minimum workout catalog coverage
  it('Property 6: filterWorkouts returns at least 3 items for any (phase, experienceLevel) combination', () => {
    // Validates: Requirements 5.5
    fc.assert(
      fc.property(
        phaseArb,
        experienceLevelArb,
        fitnessGoalArb,
        (phase, experienceLevel, fitnessGoal) => {
          const results = filterWorkouts(workoutCatalog, phase, { experienceLevel, fitnessGoal });
          expect(results.length).toBeGreaterThanOrEqual(3);
        }
      ),
      { numRuns: 100 }
    );
  });
});
