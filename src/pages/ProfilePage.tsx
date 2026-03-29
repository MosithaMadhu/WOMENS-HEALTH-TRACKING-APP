import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useProfile, validateProfile } from '../contexts/ProfileContext';
import { useCycle } from '../contexts/CycleContext';
import { ContentCard } from '../components/ContentCard';
import { NavBar } from '../components/NavBar';
import type { FitnessGoal, ExperienceLevel, FoodHabit, Phase } from '../types/index';

// ─── Shared input/select styles (matches OnboardingPage) ──────────────────

const inputClass =
  'rounded-card border border-purple-200 bg-lavender/40 px-4 py-2.5 text-sm text-gray-700 placeholder-purple-300 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition duration-200 w-full';

const selectClass =
  'rounded-card border border-purple-200 bg-lavender/40 px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition duration-200 w-full';

const errorClass = 'text-xs text-rose-500 mt-0.5';

// ─── Form state ────────────────────────────────────────────────────────────

interface ProfileFields {
  displayName: string;
  age: string;
  heightCm: string;
  weightKg: string;
  fitnessGoal: FitnessGoal | '';
  experienceLevel: ExperienceLevel | '';
  foodHabit: FoodHabit | '';
  foodAllergies: string;
  preferredCuisineRegion: string;
  selfCareRoutines: string;
}

type ProfileErrors = Partial<Record<keyof ProfileFields, string>>;

const PHASE_OPTIONS: { value: Phase | ''; label: string }[] = [
  { value: '', label: 'Auto (computed)' },
  { value: 'Menstruation', label: 'Menstruation' },
  { value: 'Follicular', label: 'Follicular' },
  { value: 'Ovulation', label: 'Ovulation' },
  { value: 'Luteal', label: 'Luteal' },
];

// ─── Validation ────────────────────────────────────────────────────────────

function validateFields(fields: ProfileFields): ProfileErrors {
  const errors: ProfileErrors = {};
  const age = Number(fields.age);
  if (!fields.age || isNaN(age) || age < 13 || age > 99) {
    errors.age = 'Age must be between 13 and 99.';
  }
  if (!fields.heightCm || isNaN(Number(fields.heightCm))) {
    errors.heightCm = 'Height is required.';
  }
  if (!fields.weightKg || isNaN(Number(fields.weightKg))) {
    errors.weightKg = 'Weight is required.';
  }
  if (!fields.fitnessGoal) {
    errors.fitnessGoal = 'Fitness goal is required.';
  }
  if (!fields.experienceLevel) {
    errors.experienceLevel = 'Experience level is required.';
  }
  if (!fields.foodHabit) {
    errors.foodHabit = 'Food habit is required.';
  }
  return errors;
}

// ─── Component ─────────────────────────────────────────────────────────────

/**
 * Profile settings page.
 * Pre-populates form from ProfileContext, saves via saveProfile,
 * supports manual phase override via CycleContext, and logout via AuthContext.
 * Requirements: 4.1, 4.2, 4.3, 1.6, 2.3
 */
export function ProfilePage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { profile, saveProfile } = useProfile();
  const { manualPhaseOverride, setManualOverride } = useCycle();

  const [fields, setFields] = useState<ProfileFields>({
    displayName: '',
    age: '',
    heightCm: '',
    weightKg: '',
    fitnessGoal: '',
    experienceLevel: '',
    foodHabit: '',
    foodAllergies: '',
    preferredCuisineRegion: '',
    selfCareRoutines: '',
  });

  const [errors, setErrors] = useState<ProfileErrors>({});
  const [globalError, setGlobalError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Pre-populate form when profile loads (Req 4.1)
  useEffect(() => {
    if (!profile) return;
    setFields({
      displayName: profile.displayName ?? '',
      age: profile.age != null ? String(profile.age) : '',
      heightCm: profile.heightCm != null ? String(profile.heightCm) : '',
      weightKg: profile.weightKg != null ? String(profile.weightKg) : '',
      fitnessGoal: profile.fitnessGoal ?? '',
      experienceLevel: profile.experienceLevel ?? '',
      foodHabit: profile.foodHabit ?? '',
      foodAllergies: (profile.foodAllergies ?? []).join(', '),
      preferredCuisineRegion: profile.preferredCuisineRegion ?? '',
      selfCareRoutines: (profile.selfCareRoutines ?? []).join(', '),
    });
  }, [profile]);

  // ── Save handler ──────────────────────────────────────────────────────

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setGlobalError('');
    setSaved(false);

    const fieldErrors = validateFields(fields);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    const profileData = {
      displayName: fields.displayName.trim(),
      age: Number(fields.age),
      heightCm: Number(fields.heightCm),
      weightKg: Number(fields.weightKg),
      fitnessGoal: fields.fitnessGoal as FitnessGoal,
      experienceLevel: fields.experienceLevel as ExperienceLevel,
      foodHabit: fields.foodHabit as FoodHabit,
      foodAllergies: fields.foodAllergies
        ? fields.foodAllergies.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      preferredCuisineRegion: fields.preferredCuisineRegion.trim(),
      selfCareRoutines: fields.selfCareRoutines
        ? fields.selfCareRoutines.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    };

    // Context-level validation as safety net (Req 4.3)
    const ctxErrors = validateProfile(profileData);
    if (ctxErrors.length > 0) {
      setGlobalError(ctxErrors.join('; '));
      return;
    }

    setSaving(true);
    try {
      await saveProfile(profileData);
      setSaved(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile.';
      setGlobalError(msg);
    } finally {
      setSaving(false);
    }
  }

  // ── Logout handler (Req 1.6) ──────────────────────────────────────────

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  // ── Phase override handler (Req 2.3) ─────────────────────────────────

  async function handlePhaseOverride(value: string) {
    const phase = value === '' ? null : (value as Phase);
    await setManualOverride(phase);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/30 via-blush/20 to-baby-blue/20">
      <NavBar />

      <main className="pb-20 md:pl-52 px-4 pt-8 max-w-2xl mx-auto md:mx-0">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-700">Profile 👤</h1>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl border border-rose-200 text-rose-500 text-sm font-medium hover:bg-rose-50 active:scale-95 transition-all duration-200"
          >
            Log out
          </button>
        </div>

        {/* ── Manual phase override (Req 2.3) ── */}
        <ContentCard className="mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-3">Phase override</p>
          <p className="text-xs text-gray-500 mb-3">
            Override the computed phase if you know where you are in your cycle.
          </p>
          <select
            value={manualPhaseOverride ?? ''}
            onChange={(e) => handlePhaseOverride(e.target.value)}
            className={selectClass}
            aria-label="Manual phase override"
          >
            {PHASE_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </ContentCard>

        {/* ── Profile form (Req 4.1, 4.2, 4.3) ── */}
        <ContentCard>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <h2 className="text-base font-semibold text-gray-700">Personal details</h2>

            {/* Display name */}
            <div className="flex flex-col gap-1">
              <label htmlFor="displayName" className="text-sm text-gray-600 font-medium">
                Display name
              </label>
              <input
                id="displayName"
                type="text"
                placeholder="e.g. Neel"
                value={fields.displayName}
                onChange={(e) => setFields({ ...fields, displayName: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* Age */}
            <div className="flex flex-col gap-1">
              <label htmlFor="age" className="text-sm text-gray-600 font-medium">
                Age <span className="text-rose-400">*</span>
              </label>
              <input
                id="age"
                type="number"
                min={13}
                max={99}
                placeholder="e.g. 25"
                value={fields.age}
                onChange={(e) => setFields({ ...fields, age: e.target.value })}
                className={inputClass}
              />
              {errors.age && <p className={errorClass}>{errors.age}</p>}
            </div>

            {/* Height + Weight */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="heightCm" className="text-sm text-gray-600 font-medium">
                  Height (cm) <span className="text-rose-400">*</span>
                </label>
                <input
                  id="heightCm"
                  type="number"
                  min={1}
                  placeholder="e.g. 165"
                  value={fields.heightCm}
                  onChange={(e) => setFields({ ...fields, heightCm: e.target.value })}
                  className={inputClass}
                />
                {errors.heightCm && <p className={errorClass}>{errors.heightCm}</p>}
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="weightKg" className="text-sm text-gray-600 font-medium">
                  Weight (kg) <span className="text-rose-400">*</span>
                </label>
                <input
                  id="weightKg"
                  type="number"
                  min={1}
                  step="0.1"
                  placeholder="e.g. 60"
                  value={fields.weightKg}
                  onChange={(e) => setFields({ ...fields, weightKg: e.target.value })}
                  className={inputClass}
                />
                {errors.weightKg && <p className={errorClass}>{errors.weightKg}</p>}
              </div>
            </div>

            {/* Fitness goal */}
            <div className="flex flex-col gap-1">
              <label htmlFor="fitnessGoal" className="text-sm text-gray-600 font-medium">
                Fitness goal <span className="text-rose-400">*</span>
              </label>
              <select
                id="fitnessGoal"
                value={fields.fitnessGoal}
                onChange={(e) => setFields({ ...fields, fitnessGoal: e.target.value as FitnessGoal | '' })}
                className={selectClass}
              >
                <option value="">Select a goal…</option>
                <option value="Strength">Strength</option>
                <option value="WeightLoss">Weight Loss</option>
                <option value="PCODReversal">PCOD Reversal</option>
                <option value="Endurance">Endurance</option>
              </select>
              {errors.fitnessGoal && <p className={errorClass}>{errors.fitnessGoal}</p>}
            </div>

            {/* Experience level */}
            <div className="flex flex-col gap-1">
              <label htmlFor="experienceLevel" className="text-sm text-gray-600 font-medium">
                Experience level <span className="text-rose-400">*</span>
              </label>
              <select
                id="experienceLevel"
                value={fields.experienceLevel}
                onChange={(e) => setFields({ ...fields, experienceLevel: e.target.value as ExperienceLevel | '' })}
                className={selectClass}
              >
                <option value="">Select a level…</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Expert">Expert</option>
              </select>
              {errors.experienceLevel && <p className={errorClass}>{errors.experienceLevel}</p>}
            </div>

            {/* Food habit */}
            <div className="flex flex-col gap-1">
              <label htmlFor="foodHabit" className="text-sm text-gray-600 font-medium">
                Food habit <span className="text-rose-400">*</span>
              </label>
              <select
                id="foodHabit"
                value={fields.foodHabit}
                onChange={(e) => setFields({ ...fields, foodHabit: e.target.value as FoodHabit | '' })}
                className={selectClass}
              >
                <option value="">Select a habit…</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="NonVegetarian">Non-Vegetarian</option>
                <option value="Vegan">Vegan</option>
              </select>
              {errors.foodHabit && <p className={errorClass}>{errors.foodHabit}</p>}
            </div>

            {/* Food allergies */}
            <div className="flex flex-col gap-1">
              <label htmlFor="foodAllergies" className="text-sm text-gray-600 font-medium">
                Food allergies
                <span className="ml-1 text-xs text-gray-400 font-normal">(comma-separated)</span>
              </label>
              <input
                id="foodAllergies"
                type="text"
                placeholder="e.g. gluten, dairy, nuts"
                value={fields.foodAllergies}
                onChange={(e) => setFields({ ...fields, foodAllergies: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* Preferred cuisine region */}
            <div className="flex flex-col gap-1">
              <label htmlFor="preferredCuisineRegion" className="text-sm text-gray-600 font-medium">
                Preferred cuisine region
              </label>
              <input
                id="preferredCuisineRegion"
                type="text"
                placeholder="e.g. South Indian, Mediterranean"
                value={fields.preferredCuisineRegion}
                onChange={(e) => setFields({ ...fields, preferredCuisineRegion: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* Self-care routines */}
            <div className="flex flex-col gap-1">
              <label htmlFor="selfCareRoutines" className="text-sm text-gray-600 font-medium">
                Self-care routines
                <span className="ml-1 text-xs text-gray-400 font-normal">(comma-separated)</span>
              </label>
              <input
                id="selfCareRoutines"
                type="text"
                placeholder="e.g. journaling, evening walk"
                value={fields.selfCareRoutines}
                onChange={(e) => setFields({ ...fields, selfCareRoutines: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* Global error */}
            {globalError && (
              <p role="alert" className="text-sm text-rose-500 bg-blush/50 rounded-lg px-3 py-2">
                {globalError}
              </p>
            )}

            {/* Success message */}
            {saved && !globalError && (
              <p role="status" className="text-sm text-emerald-600 bg-sage-green/30 rounded-lg px-3 py-2">
                Profile saved ✓
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="mt-1 rounded-card bg-purple-400 hover:bg-purple-500 disabled:opacity-60 text-white font-medium py-2.5 transition duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </ContentCard>
      </main>
    </div>
  );
}

export default ProfilePage;
