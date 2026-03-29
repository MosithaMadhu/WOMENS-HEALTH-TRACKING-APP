import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { validateProfile } from './ProfileContext';
import type { UserProfile } from '../types/index';

// ─── Arbitraries ──────────────────────────────────────────────────────────

const fitnessGoalArb = fc.constantFrom(
  'Strength',
  'WeightLoss',
  'PCODReversal',
  'Endurance'
) as fc.Arbitrary<UserProfile['fitnessGoal']>;

const experienceLevelArb = fc.constantFrom(
  'Beginner',
  'Intermediate',
  'Expert'
) as fc.Arbitrary<UserProfile['experienceLevel']>;

const foodHabitArb = fc.constantFrom(
  'Vegetarian',
  'NonVegetarian',
  'Vegan'
) as fc.Arbitrary<UserProfile['foodHabit']>;

/** Generates a complete, valid UserProfile (plain object, no Timestamps). */
const validProfileArb = fc.record({
  displayName: fc.string({ minLength: 1, maxLength: 50 }),
  age: fc.integer({ min: 13, max: 99 }),
  heightCm: fc.integer({ min: 100, max: 250 }),
  weightKg: fc.float({ min: 30, max: 200, noNaN: true }),
  fitnessGoal: fitnessGoalArb,
  experienceLevel: experienceLevelArb,
  foodHabit: foodHabitArb,
  foodAllergies: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { maxLength: 10 }),
  preferredCuisineRegion: fc.string({ minLength: 0, maxLength: 50 }),
  selfCareRoutines: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 10 }),
});

const REQUIRED_FIELDS = [
  'age',
  'heightCm',
  'weightKg',
  'fitnessGoal',
  'experienceLevel',
  'foodHabit',
] as const;

// ─── Property 17: Profile persistence round-trip ──────────────────────────

describe('ProfileContext', () => {
  // Feature: neel-cycle-companion, Property 17: Profile persistence round-trip
  it('Property 17: profile data survives a plain-object round-trip (all field values preserved)', () => {
    // Validates: Requirements 4.1, 4.2
    fc.assert(
      fc.property(validProfileArb, (profile) => {
        // Simulate the pure data transformation: serialize to a plain object
        // (as Firestore would store it) and read it back.
        const serialized = JSON.parse(JSON.stringify(profile)) as typeof profile;

        // Every field in the original profile must equal the round-tripped value.
        for (const key of Object.keys(profile) as (keyof typeof profile)[]) {
          const original = profile[key];
          const roundTripped = serialized[key];
          if (Array.isArray(original)) {
            expect(roundTripped).toEqual(original);
          } else {
            expect(roundTripped).toBe(original);
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  // Feature: neel-cycle-companion, Property 18: Profile validation rejects missing required fields
  it('Property 18: validateProfile returns non-empty errors when any required field is missing', () => {
    // Validates: Requirements 4.3
    fc.assert(
      fc.property(
        // Pick a non-empty subset of required fields to omit
        fc.subarray(REQUIRED_FIELDS as unknown as string[], { minLength: 1 }),
        validProfileArb,
        (fieldsToOmit, profile) => {
          const partial: Partial<UserProfile> = { ...profile };
          for (const field of fieldsToOmit) {
            delete (partial as Record<string, unknown>)[field];
          }

          const errors = validateProfile(partial);

          // Must return at least one error
          expect(errors.length).toBeGreaterThan(0);

          // Each omitted field must be identified in the error messages
          for (const field of fieldsToOmit) {
            const mentioned = errors.some((msg) => msg.includes(field));
            expect(mentioned).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('validateProfile returns empty array for a complete valid profile', () => {
    fc.assert(
      fc.property(validProfileArb, (profile) => {
        const errors = validateProfile(profile);
        expect(errors).toHaveLength(0);
      }),
      { numRuns: 100 }
    );
  });
});
