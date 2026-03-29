import type { ReactNode } from 'react';

interface ContentCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Pastel card container with ≥16px border radius, soft shadow, and hover micro-interaction.
 * Requirements: 11.2, 11.3, 11.4
 */
export function ContentCard({ children, className = '' }: ContentCardProps) {
  return (
    <div
      className={[
        'bg-white rounded-card shadow-card p-5 transition-all duration-300 hover:shadow-card-hover',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}

export default ContentCard;
