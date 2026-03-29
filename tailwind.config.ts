import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Pastel design tokens
        lavender: '#E6DEFF',
        blush: '#FFD6E0',
        'baby-blue': '#D6EEFF',
        sage: '#D6EFDF',
        // Phase-specific aliases
        phase: {
          menstruation: '#FFD6E0',  // blush pink
          follicular: '#D6EEFF',    // baby blue
          ovulation: '#D6EFDF',     // sage green
          luteal: '#E6DEFF',        // lavender
        },
      },
      borderRadius: {
        card: '16px',
        'card-lg': '24px',
      },
      boxShadow: {
        card: '0 4px 16px 0 rgba(180, 160, 200, 0.12)',
        'card-hover': '0 8px 24px 0 rgba(180, 160, 200, 0.22)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      transitionDuration: {
        DEFAULT: '300ms',
      },
    },
  },
  plugins: [],
};

export default config;
