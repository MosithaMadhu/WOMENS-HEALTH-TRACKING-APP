import type { FoodItem, Phase, UserProfile } from '../../types/index';

/**
 * Filter food catalog items by phase, foodHabit, allergens, and cuisineRegion.
 *
 * Logic:
 * 1. Keep items whose phases array includes the given phase.
 * 2. Keep items whose suitableFor array includes the user's foodHabit.
 * 3. Exclude items where any allergen overlaps with profile.foodAllergies.
 * 4. If preferredCuisineRegion is non-empty, sort matching-region items first
 *    while still returning all non-allergen items.
 */
export function filterFoods(
  catalog: FoodItem[],
  phase: Phase,
  profile: Pick<UserProfile, 'foodHabit' | 'foodAllergies' | 'preferredCuisineRegion'>
): FoodItem[] {
  const { foodHabit, foodAllergies, preferredCuisineRegion } = profile;

  // Steps 1–3: phase + habit + allergen exclusion
  const filtered = catalog.filter(
    item =>
      item.phases.includes(phase) &&
      item.suitableFor.includes(foodHabit) &&
      !item.allergens.some(allergen => foodAllergies.includes(allergen))
  );

  // Step 4: prefer matching cuisine region (put them first), keep all others
  if (preferredCuisineRegion.trim() === '') {
    return filtered;
  }

  const preferred = filtered.filter(item => item.cuisineRegion === preferredCuisineRegion);
  const rest = filtered.filter(item => item.cuisineRegion !== preferredCuisineRegion);

  return [...preferred, ...rest];
}
