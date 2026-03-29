import type { SelfCareItem } from '../types/index';

// Feature: neel-cycle-companion
// Covers all phases with ≥ 3 items per phase.
// Includes: bubble bath, nature walk, pet time, skincare, pedicure, manicure, digital detox.
// All catalog items have isCustom: false.

export const selfCareCatalog: SelfCareItem[] = [
  // ─── MENSTRUATION ─────────────────────────────────────────────────────────

  {
    id: 'sc-bubble-bath',
    name: 'Bubble Bath',
    phases: ['Menstruation', 'Luteal'],
    ctaLabel: 'Take a bubble bath 🛁',
    isCustom: false,
  },
  {
    id: 'sc-skincare',
    name: 'Skincare Routine',
    phases: ['Menstruation', 'Follicular', 'Luteal'],
    ctaLabel: 'Do your skincare routine ✨',
    isCustom: false,
  },
  {
    id: 'sc-digital-detox',
    name: 'Digital Detox',
    phases: ['Menstruation', 'Luteal'],
    ctaLabel: 'Unplug and rest from screens 🌙',
    isCustom: false,
  },
  {
    id: 'sc-pet-time',
    name: 'Time with Pet',
    phases: ['Menstruation', 'Follicular', 'Ovulation', 'Luteal'],
    ctaLabel: 'Spend time with your pet 🐾',
    isCustom: false,
  },

  // ─── FOLLICULAR ───────────────────────────────────────────────────────────

  {
    id: 'sc-nature-walk',
    name: 'Nature Walk',
    phases: ['Follicular', 'Ovulation'],
    ctaLabel: 'Go for a nature walk 🌿',
    isCustom: false,
  },
  {
    id: 'sc-manicure',
    name: 'Manicure',
    phases: ['Follicular', 'Ovulation'],
    ctaLabel: 'Treat yourself to a manicure 💅',
    isCustom: false,
  },

  // ─── OVULATION ────────────────────────────────────────────────────────────

  {
    id: 'sc-pedicure',
    name: 'Pedicure',
    phases: ['Ovulation', 'Luteal'],
    ctaLabel: 'Treat yourself to a pedicure 💅',
    isCustom: false,
  },
  {
    id: 'sc-journaling',
    name: 'Journaling',
    phases: ['Ovulation', 'Luteal'],
    ctaLabel: 'Write in your journal 📓',
    isCustom: false,
  },

  // ─── LUTEAL (additional coverage) ─────────────────────────────────────────

  {
    id: 'sc-warm-tea',
    name: 'Warm Herbal Tea',
    phases: ['Luteal', 'Menstruation'],
    ctaLabel: 'Brew a calming herbal tea 🍵',
    isCustom: false,
  },
];
