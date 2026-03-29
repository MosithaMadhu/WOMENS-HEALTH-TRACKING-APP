import type { WorkoutItem, Phase, UserProfile } from '../../types/index';

/**
 * Filter workout catalog items by phase, experienceLevel, and fitnessGoal.
 * If fewer than 3 items match, fallback items matching the phase are appended
 * (without duplicates) until at least 3 items are returned.
 */
export function filterWorkouts(
  catalog: WorkoutItem[],
  phase: Phase,
  profile: Pick<UserProfile, 'experienceLevel' | 'fitnessGoal'>
): WorkoutItem[] {
  const { experienceLevel, fitnessGoal } = profile;

  // Step 1: Filter by phase AND experienceLevel
  const phaseAndLevelMatches = catalog.filter(
    item =>
      item.phases.includes(phase) &&
      item.experienceLevels.includes(experienceLevel)
  );

  // Step 2: Apply fitnessGoal filter
  let results: WorkoutItem[];

  if (fitnessGoal === 'PCODReversal') {
    // Prioritize isLowImpact items first, then include items with PCODReversal in fitnessGoals
    const lowImpact = phaseAndLevelMatches.filter(item => item.isLowImpact);
    const lowImpactIds = new Set(lowImpact.map(item => item.id));
    const pcodGoal = phaseAndLevelMatches.filter(
      item => !lowImpactIds.has(item.id) && item.fitnessGoals.includes('PCODReversal')
    );
    results = [...lowImpact, ...pcodGoal];
  } else {
    // Filter by fitnessGoal membership
    results = phaseAndLevelMatches.filter(item =>
      item.fitnessGoals.includes(fitnessGoal)
    );
  }

  // Step 3: Fallback — if fewer than 3 results, append phase-matching items
  if (results.length < 3) {
    const resultIds = new Set(results.map(item => item.id));
    const fallbacks = catalog.filter(
      item => item.phases.includes(phase) && !resultIds.has(item.id)
    );
    for (const fb of fallbacks) {
      if (results.length >= 3) break;
      results.push(fb);
    }
  }

  return results;
}
