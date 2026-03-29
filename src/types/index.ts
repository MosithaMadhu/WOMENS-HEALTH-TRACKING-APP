import type { Timestamp } from 'firebase/firestore';

// ─── Union type literals ───────────────────────────────────────────────────

export type Phase = 'Menstruation' | 'Follicular' | 'Ovulation' | 'Luteal';

export type FitnessGoal = 'Strength' | 'WeightLoss' | 'PCODReversal' | 'Endurance';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Expert';

export type FoodHabit = 'Vegetarian' | 'NonVegetarian' | 'Vegan';

export type Priority = 'High' | 'Moderate' | 'Low';

export type FoodType =
  | 'Meal'
  | 'Snack'
  | 'Smoothie'
  | 'QuickPrep'
  | 'Salad'
  | 'Juice'
  | 'Tea'
  | 'Dessert';

// ─── Firestore document interfaces ────────────────────────────────────────

/** Stored at users/{uid}/profile */
export interface UserProfile {
  displayName: string;
  age: number;                        // 13–99
  heightCm: number;
  weightKg: number;
  fitnessGoal: FitnessGoal;
  experienceLevel: ExperienceLevel;
  foodHabit: FoodHabit;
  foodAllergies: string[];
  preferredCuisineRegion: string;
  selfCareRoutines: string[];         // custom routines added by user
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** Stored at users/{uid}/cycle */
export interface CycleData {
  cycleStartDate: string;             // "YYYY-MM-DD"
  cycleLength: number;                // default 28, range 21–35
  manualPhaseOverride: Phase | null;
  updatedAt: Timestamp;
}

/** Stored at users/{uid}/completions/{YYYY-MM-DD} */
export interface DailyCompletion {
  date: string;                       // "YYYY-MM-DD"
  completions: Record<string, boolean>; // actionId → true
  totalActions: number;               // snapshot of total available that day
  updatedAt: Timestamp;
}

/** Stored at users/{uid}/tasks/{taskId} */
export interface Task {
  id: string;
  name: string;
  priority: Priority;
  deadline: string;                   // "YYYY-MM-DD"
  completed: boolean;
  completedAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ─── Static content catalog interfaces (not stored in Firestore) ──────────

export interface WorkoutItem {
  id: string;
  name: string;
  description: string;
  phases: Phase[];
  experienceLevels: ExperienceLevel[];
  fitnessGoals: FitnessGoal[];
  isLowImpact: boolean;               // true for PCOD Reversal priority
  ctaLabel: string;                   // e.g. "Start yoga session"
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  type: FoodType;
  phases: Phase[];
  suitableFor: FoodHabit[];
  allergens: string[];
  cuisineRegion: string;
  ctaLabel: string;                   // e.g. "Cook this meal"
}

export interface MeditationItem {
  id: string;
  name: string;
  durationMinutes: number;
  phases: Phase[];
  technique: string | null;           // null for guided meditations
  ctaLabel: string;                   // e.g. "Begin 5-min meditation"
}

export interface SelfCareItem {
  id: string;
  name: string;
  phases: Phase[];
  ctaLabel: string;                   // e.g. "Take a bubble bath 🛁"
  isCustom: boolean;
}
