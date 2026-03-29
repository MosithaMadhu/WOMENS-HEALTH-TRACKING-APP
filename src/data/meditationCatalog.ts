import type { MeditationItem } from '../types/index';

// Feature: neel-cycle-companion
// Covers all phases with ≥ 3 items per phase, within phase-specific duration ranges.
// Includes Box Breathing, 4-7-8 Breathing, and Alternate Nostril Breathing techniques.
// Duration ranges: Menstruation 5–10 min, Follicular 5–7 min, Ovulation 2–3 min, Luteal 7–10 min.

export const meditationCatalog: MeditationItem[] = [
  // ─── MENSTRUATION (5–10 min calming sessions) ─────────────────────────────

  {
    id: 'm-mens-1',
    name: 'Body Scan Relaxation',
    durationMinutes: 10,
    phases: ['Menstruation'],
    technique: null,
    ctaLabel: 'Begin 10-min body scan',
  },
  {
    id: 'm-mens-2',
    name: '4-7-8 Breathing',
    durationMinutes: 5,
    phases: ['Menstruation'],
    technique: '4-7-8 Breathing',
    ctaLabel: 'Try 4-7-8 breathing',
  },
  {
    id: 'm-mens-3',
    name: 'Gentle Loving-Kindness Meditation',
    durationMinutes: 7,
    phases: ['Menstruation'],
    technique: null,
    ctaLabel: 'Begin 7-min loving-kindness',
  },
  {
    id: 'm-mens-4',
    name: 'Alternate Nostril Breathing',
    durationMinutes: 5,
    phases: ['Menstruation', 'Luteal'],
    technique: 'Alternate Nostril Breathing',
    ctaLabel: 'Try alternate nostril breathing',
  },

  // ─── FOLLICULAR (5–7 min energising sessions) ─────────────────────────────

  {
    id: 'm-foll-1',
    name: 'Energising Breath Awareness',
    durationMinutes: 5,
    phases: ['Follicular'],
    technique: null,
    ctaLabel: 'Begin 5-min breath awareness',
  },
  {
    id: 'm-foll-2',
    name: 'Box Breathing',
    durationMinutes: 5,
    phases: ['Follicular', 'Ovulation'],
    technique: 'Box Breathing',
    ctaLabel: 'Try box breathing',
  },
  {
    id: 'm-foll-3',
    name: 'Morning Intention Setting',
    durationMinutes: 7,
    phases: ['Follicular'],
    technique: null,
    ctaLabel: 'Begin 7-min intention setting',
  },
  {
    id: 'm-foll-4',
    name: 'Visualisation for Clarity',
    durationMinutes: 6,
    phases: ['Follicular'],
    technique: null,
    ctaLabel: 'Begin 6-min visualisation',
  },

  // ─── OVULATION (2–3 min focus sessions) ───────────────────────────────────

  {
    id: 'm-ovul-1',
    name: 'Quick Focus Reset',
    durationMinutes: 3,
    phases: ['Ovulation'],
    technique: null,
    ctaLabel: 'Begin 3-min focus reset',
  },
  {
    id: 'm-ovul-2',
    name: 'Mindful Minute Breathing',
    durationMinutes: 2,
    phases: ['Ovulation'],
    technique: null,
    ctaLabel: 'Begin 2-min mindful breathing',
  },
  {
    id: 'm-ovul-3',
    name: 'Confidence Affirmation Meditation',
    durationMinutes: 3,
    phases: ['Ovulation'],
    technique: null,
    ctaLabel: 'Begin 3-min affirmation',
  },

  // ─── LUTEAL (7–10 min grounding sessions) ─────────────────────────────────

  {
    id: 'm-lut-1',
    name: 'Grounding Body Awareness',
    durationMinutes: 10,
    phases: ['Luteal'],
    technique: null,
    ctaLabel: 'Begin 10-min grounding session',
  },
  {
    id: 'm-lut-2',
    name: 'Calming Breath Journey',
    durationMinutes: 8,
    phases: ['Luteal'],
    technique: null,
    ctaLabel: 'Begin 8-min breath journey',
  },
  {
    id: 'm-lut-3',
    name: 'Yoga Nidra for Rest',
    durationMinutes: 10,
    phases: ['Luteal'],
    technique: null,
    ctaLabel: 'Begin 10-min yoga nidra',
  },
  {
    id: 'm-lut-4',
    name: 'Self-Compassion Meditation',
    durationMinutes: 7,
    phases: ['Luteal'],
    technique: null,
    ctaLabel: 'Begin 7-min self-compassion',
  },
];
