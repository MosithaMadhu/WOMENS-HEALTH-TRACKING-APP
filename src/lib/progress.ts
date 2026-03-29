/**
 * Computes the daily progress percentage based on completed actions.
 *
 * @param completions - A record mapping actionId to completion status
 * @param totalActions - The total number of actions available today
 * @returns A percentage (0–100) rounded to the nearest integer
 */
export function computeDailyProgress(
  completions: Record<string, boolean>,
  totalActions: number
): number {
  if (totalActions === 0) return 0;
  const completed = Object.values(completions).filter(Boolean).length;
  return Math.round((completed / totalActions) * 100);
}
