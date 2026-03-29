interface ActionButtonProps {
  label: string;
  completedLabel: string;
  actionId: string;
  completed: boolean;
  onActivate: () => void;
}

/**
 * Contextual CTA button that reflects completion state.
 * - When not completed: primary style, hover scale micro-interaction.
 * - When completed: muted green style, disabled.
 * - 300ms CSS transition on all interactive properties.
 * Requirements: 10.1, 10.2, 10.3, 11.3, 11.4
 */
export function ActionButton({
  label,
  completedLabel,
  actionId,
  completed,
  onActivate,
}: ActionButtonProps) {
  return (
    <button
      id={actionId}
      type="button"
      disabled={completed}
      onClick={completed ? undefined : onActivate}
      className={[
        'inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-semibold',
        'transition-all duration-300',
        completed
          ? 'bg-green-100 text-green-700 cursor-default opacity-80'
          : 'bg-lavender text-gray-800 hover:scale-105 active:scale-95 hover:shadow-card-hover cursor-pointer',
      ].join(' ')}
    >
      {completed ? completedLabel : label}
    </button>
  );
}

export default ActionButton;
