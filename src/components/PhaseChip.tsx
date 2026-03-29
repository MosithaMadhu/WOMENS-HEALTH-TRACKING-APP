import type { Phase } from '../types';
import { getPhaseColor } from '../lib/phaseColor';

interface PhaseChipProps {
  phase: Phase;
}

/**
 * Colored badge displaying the current cycle phase.
 * Uses inline style for background because Tailwind cannot resolve dynamic hex values.
 * Requirements: 3.1, 11.1
 */
export function PhaseChip({ phase }: PhaseChipProps) {
  const bg = getPhaseColor(phase);

  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-gray-700"
      style={{ backgroundColor: bg }}
    >
      {phase}
    </span>
  );
}

export default PhaseChip;
