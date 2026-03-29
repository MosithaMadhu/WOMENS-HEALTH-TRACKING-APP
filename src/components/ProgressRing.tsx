interface ProgressRingProps {
  percentage: number;   // 0–100
  size?: number;        // diameter in px, default 80
  strokeWidth?: number; // default 8
}

/**
 * SVG circular progress indicator.
 * Requirements: 12.1
 */
export function ProgressRing({
  percentage,
  size = 80,
  strokeWidth = 8,
}: ProgressRingProps) {
  const clampedPct = Math.min(100, Math.max(0, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clampedPct / 100) * circumference;
  const center = size / 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-label={`${clampedPct}% complete`}
      role="img"
    >
      {/* Track */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="#E6DEFF"
        strokeWidth={strokeWidth}
      />
      {/* Progress arc */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="#9B7FD4"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${center} ${center})`}
        style={{ transition: 'stroke-dashoffset 300ms ease' }}
      />
      {/* Label */}
      <text
        x={center}
        y={center}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size * 0.2}
        fill="#4B3F72"
        fontWeight="600"
      >
        {clampedPct}%
      </text>
    </svg>
  );
}

export default ProgressRing;
