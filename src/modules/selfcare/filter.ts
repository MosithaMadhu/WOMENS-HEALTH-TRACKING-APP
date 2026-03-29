import type { SelfCareItem, Phase, UserProfile } from '../../types/index';

/**
 * Filter self-care catalog items by phase and merge in any custom routines
 * from the user's profile.
 *
 * Logic:
 *  1. Filter catalog items where item.phases includes the given phase.
 *  2. Convert profile.selfCareRoutines (string[]) into SelfCareItem objects
 *     with isCustom: true, phases covering all phases, and a ctaLabel derived
 *     from the routine name.
 *  3. Append custom items to the filtered catalog items.
 *  4. Return the combined list.
 */
export function filterSelfCare(
  catalog: SelfCareItem[],
  phase: Phase,
  profile: Pick<UserProfile, 'selfCareRoutines'>
): SelfCareItem[] {
  const allPhases: Phase[] = ['Menstruation', 'Follicular', 'Ovulation', 'Luteal'];

  // Step 1: filter catalog by phase
  const phaseItems = catalog.filter(item => item.phases.includes(phase));

  // Step 2: convert custom routines into SelfCareItem objects
  const customItems: SelfCareItem[] = profile.selfCareRoutines.map((routine, index) => ({
    id: `custom-${index}-${routine.toLowerCase().replace(/\s+/g, '-')}`,
    name: routine,
    phases: allPhases,
    ctaLabel: `${routine} 🌸`,
    isCustom: true,
  }));

  // Step 3 & 4: combine and return
  return [...phaseItems, ...customItems];
}
