import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/dashboard',  label: 'Dashboard',  emoji: '🏠' },
  { to: '/workout',    label: 'Workout',     emoji: '💪' },
  { to: '/food',       label: 'Food',        emoji: '🥗' },
  { to: '/meditation', label: 'Meditation',  emoji: '🧘' },
  { to: '/selfcare',   label: 'Self-Care',   emoji: '🌸' },
  { to: '/tasks',      label: 'Tasks',       emoji: '✅' },
  { to: '/profile',    label: 'Profile',     emoji: '👤' },
];

/**
 * Responsive navigation:
 * - Mobile (< md): fixed bottom bar with icon + label
 * - Desktop (≥ md): fixed left sidebar with icon + label
 * Requirements: 11.6
 */
export function NavBar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    [
      'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300',
      isActive
        ? 'bg-lavender text-gray-800 font-semibold'
        : 'text-gray-500 hover:bg-lavender/50 hover:text-gray-700',
    ].join(' ');

  return (
    <>
      {/* ── Desktop sidebar (md+) ── */}
      <nav className="hidden md:flex flex-col fixed left-0 top-0 h-full w-52 bg-white shadow-card pt-8 pb-6 px-4 gap-1 z-40">
        <span className="text-lg font-bold text-gray-700 mb-6 px-3">NEEL 🌙</span>
        {NAV_ITEMS.map(({ to, label, emoji }) => (
          <NavLink key={to} to={to} className={linkClass}>
            <span>{emoji}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* ── Mobile bottom bar (< md) ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_12px_rgba(180,160,200,0.15)] flex justify-around items-center h-16 z-40 px-1">
        {NAV_ITEMS.map(({ to, label, emoji }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-xs transition-all duration-300',
                isActive
                  ? 'text-purple-600 font-semibold'
                  : 'text-gray-400 hover:text-gray-600',
              ].join(' ')
            }
          >
            <span className="text-lg leading-none">{emoji}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export default NavBar;
