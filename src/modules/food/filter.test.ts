import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { filterFoods } from './filter';
import { foodCatalog } from '../../data/foodCatalog';
import type { Phase, FoodHabit } from '../../types/index';

const phaseArb = fc.constantFrom<Phase>('Menstruation', 'Follicular', 'Ovulation', 'Luteal');
const nonMenstruationPhaseArb = fc.constantFrom<Phase>('Follicular', 'Ovulation', 'Luteal');
const foodHabitArb = fc.constantFrom<FoodHabit>('Vegetarian', 'NonVegetarian', 'Vegan');

const knownAllergens = ['gluten', 'dairy', 'nuts', 'eggs'] as const;
const allergyListArb = fc.subarray(knownAllergens as unknown as string[]);

describe('filterFoods', () => {
  // Feature: neel-cycle-companion, Property 7: Food filter excludes allergens and respects dietary habit
  it('Property 7: every returned item matches phase, foodHabit, and has no allergen overlap', () => {
    // Validates: Requirements 6.1, 6.9
    fc.assert(
      fc.property(
        phaseArb,
        foodHabitArb,
        allergyListArb,
        (phase, foodHabit, allergyList) => {
          const results = filterFoods(foodCatalog, phase, {
            foodHabit,
            foodAllergies: allergyList,
            preferredCuisineRegion: '',
          });

          for (const item of results) {
            // (a) item must include the requested phase
            expect(item.phases).toContain(phase);

            // (b) item must be suitable for the requested foodHabit
            expect(item.suitableFor).toContain(foodHabit);

            // (c) item must have no allergens overlapping with the user's allergyList
            const overlap = item.allergens.filter(a => allergyList.includes(a));
            expect(overlap).toHaveLength(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: neel-cycle-companion, Property 8: Non-Menstruation phases show no Zomato UI
  it('Property 8: filterFoods for non-Menstruation phases returns only items that include that phase', () => {
    // Validates: Requirements 6.8
    // Note: The Zomato discount badge and "Order this on Zomato" button are rendered only when
    // effectivePhase === 'Menstruation' (enforced at the component level in FoodPage).
    // At the filter level, we verify that non-Menstruation phases return items whose phases
    // array includes the given non-Menstruation phase — ensuring the filter won't accidentally
    // surface Menstruation-only items on non-Menstruation phases.
    fc.assert(
      fc.property(
        nonMenstruationPhaseArb,
        foodHabitArb,
        allergyListArb,
        (phase, foodHabit, allergyList) => {
          const results = filterFoods(foodCatalog, phase, {
            foodHabit,
            foodAllergies: allergyList,
            preferredCuisineRegion: '',
          });

          for (const item of results) {
            // Every returned item must include the non-Menstruation phase
            expect(item.phases).toContain(phase);
            // No Menstruation-only item should appear for a non-Menstruation phase
            // (i.e., items that only have 'Menstruation' in phases must not be returned)
            const isMenstruationOnly =
              item.phases.length === 1 && item.phases[0] === 'Menstruation';
            expect(isMenstruationOnly).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
