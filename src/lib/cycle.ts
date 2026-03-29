import { parseISO, differenceInDays } from 'date-fns';
import type { Phase } from '../types/index';

/**
 * Returns the day-of-cycle (1-indexed) for a given date.
 * Uses modulo to handle cycles spanning multiple months.
 */
export function dayOfCycle(
  cycleStartDate: string,
  cycleLength: number,
  today: string
): number {
  const start = parseISO(cycleStartDate);
  const current = parseISO(today);
  const diff = differenceInDays(current, start);
  // Use a non-negative modulo so the result is always in [1, cycleLength]
  // regardless of whether today is before or after cycleStartDate
  return ((diff % cycleLength) + cycleLength) % cycleLength + 1;
}

/**
 * Computes the menstrual cycle phase for a given date.
 *
 * Phase boundaries:
 *   Menstruation : days  1–5
 *   Follicular   : days  6–13
 *   Ovulation    : days 14–16
 *   Luteal       : days 17–cycleLength
 */
export function computePhase(
  cycleStartDate: string,
  cycleLength: number,
  today: string
): Phase {
  const day = dayOfCycle(cycleStartDate, cycleLength, today);

  if (day >= 1 && day <= 5) return 'Menstruation';
  if (day >= 6 && day <= 13) return 'Follicular';
  if (day >= 14 && day <= 16) return 'Ovulation';
  return 'Luteal'; // days 17–cycleLength
}
