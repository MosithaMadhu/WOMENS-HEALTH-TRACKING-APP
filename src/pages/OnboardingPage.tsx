import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCycle } from '../contexts/CycleContext';
import { useProfile, validateProfile } from '../contexts/ProfileContext';
import { ContentCard } from '../components/ContentCard';
import type { FitnessGoal, ExperienceLevel, FoodHabit } from '../types/index';

// ─── Step 1 state ──────────────────────────────────────────────────────────

interface Step1Fields {
  cycleStartDate: string;
  cycleLength: string;
}

interface Step1Errors {
  cycleStartDate?: string;
  cycleLength?: string;
}

// ─── Step 2 state ──────────────────────────────────────────────────────────

interface Step2Fields {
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

type Step2Errors = Partial<Record<keyof Step2Fields, string>>;

// ─── Helpers ───────────────────────────────────────────────────────────────

function validateStep1(fields: Step1Fields): Step1Errors {
  const errors: Step1Errors = {};
  if (!fields.cycleStartDate) {
    errors.cycleStartDate = 'Cycle start date is required.';
  }
  const len = Number(fields.cycleLength);
  if (!fields.cycleLength || isNaN(len) || len < 21 || len > 35) {
    errors.cycleLength = 'Cycle length must be between 21 and 35 days.';
  }
  return errors;
}

function validateStep2(fields: Step2Fields): Step2Errors {
  const errors: Step2Errors = {};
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

// ─── Shared input class ────────────────────────────────────────────────────

const inputClass =
  'rounded-card border border-purple-200 bg-lavender/40 px-4 py-2.5 text-sm text-gray-700 placeholder-purple-300 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition duration-200 w-full';

const selectClass =
  'rounded-card border border-purple-200 bg-lavender/40 px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition duration-200 w-full';

const errorClass = 'text-xs text-rose-500 mt-0.5';

// ─── Component ─────────────────────────────────────────────────────────────

/**
 * Two-step onboarding flow.
 * Step 1: cycle start date + cycle length → saveCycleData
 * Step 2: profile fields → saveProfile
 * Redirects to /dashboard on completion.
 * Requirements: 2.1, 4.1, 4.2, 4.3
 */
export default function OnboardingPage() {
  const navigate = useNavigate();
  const { saveCycleData } = useCycle();
  const { saveProfile } = useProfile();

  const [step, setStep] = useState<1 | 2>(1);
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);

  // ── Step 1 ──
  const [step1, setStep1] = useState<Step1Fields>({
    cycleStartDate: '',
    cycleLength: '28',
  });
  const [step1Errors, setStep1Errors] = useState<Step1Errors>({});

  // ── Step 2 ──
  const [step2, setStep2] = useState<Step2Fields>({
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
  const [step2Errors, setStep2Errors] = useState<Step2Errors>({});

  // ── Step 1 submit ──
  async function handleStep1Submit(e: FormEvent) {
    e.preventDefault();
    setGlobalError('');
    const errors = validateStep1(step1);
    setStep1Errors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await saveCycleData(step1.cycleStartDate, Number(step1.cycleLength));
      setStep(2);
    } catch {
      setGlobalError('Failed to save cycle data. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // ── Step 2 submit ──
  async function handleStep2Submit(e: FormEvent) {
    e.preventDefault();
    setGlobalError('');
    const errors = validateStep2(step2);
    setStep2Errors(errors);
    if (Object.keys(errors).length > 0) return;

    const profileData = {
      age: Number(step2.age),
      heightCm: Number(step2.heightCm),
      weightKg: Number(step2.weightKg),
      fitnessGoal: step2.fitnessGoal as FitnessGoal,
      experienceLevel: step2.experienceLevel as ExperienceLevel,
      foodHabit: step2.foodHabit as FoodHabit,
      foodAllergies: step2.foodAllergies
        ? step2.foodAllergies.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      preferredCuisineRegion: step2.preferredCuisineRegion.trim(),
      selfCareRoutines: step2.selfCareRoutines
        ? step2.selfCareRoutines.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    };

    // Run context-level validation as a safety net
    const ctxErrors = validateProfile(profileData);
    if (ctxErrors.length > 0) {
      setGlobalError(ctxErrors.join('; '));
      return;
    }

    setLoading(true);
    try {
      await saveProfile(profileData);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile.';
      setGlobalError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-lavender flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <h1 className="text-3xl font-semibold text-center text-purple-700 mb-1">NEEL</h1>
        <p className="text-center text-purple-400 mb-6 text-sm">
          Nurturing Energy for Evolving Lives
        </p>

        <ContentCard>
          {/* Progress indicator */}
          <div className="flex items-center gap-2 mb-6">
            <StepDot active={step === 1} done={step > 1} label="1" />
            <div className="flex-1 h-0.5 bg-purple-100 rounded-full">
              <div
                className="h-full bg-purple-300 rounded-full transition-all duration-300"
                style={{ width: step === 2 ? '100%' : '0%' }}
              />
            </div>
            <StepDot active={step === 2} done={false} label="2" />
          </div>

          <p className="text-xs text-purple-400 text-center mb-5 -mt-3">
            Step {step} of 2
          </p>

          {/* ── Step 1 ── */}
          {step === 1 && (
            <form onSubmit={handleStep1Submit} noValidate className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-gray-700">Your cycle</h2>
              <p className="text-sm text-gray-500 -mt-2">
                Tell us when your last period started so we can personalise your experience.
              </p>

              <div className="flex flex-col gap-1">
                <label htmlFor="cycleStartDate" className="text-sm text-gray-600 font-medium">
                  Last period start date <span className="text-rose-400">*</span>
                </label>
                <input
                  id="cycleStartDate"
                  type="date"
                  required
                  value={step1.cycleStartDate}
                  onChange={(e) => setStep1({ ...step1, cycleStartDate: e.target.value })}
                  className={inputClass}
                />
                {step1Errors.cycleStartDate && (
                  <p className={errorClass}>{step1Errors.cycleStartDate}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="cycleLength" className="text-sm text-gray-600 font-medium">
                  Average cycle length (days)
                  <span className="ml-1 text-xs text-gray-400 font-normal">(21–35)</span>
                </label>
                <input
                  id="cycleLength"
                  type="number"
                  min={21}
                  max={35}
                  value={step1.cycleLength}
                  onChange={(e) => setStep1({ ...step1, cycleLength: e.target.value })}
                  className={inputClass}
                />
                {step1Errors.cycleLength && (
                  <p className={errorClass}>{step1Errors.cycleLength}</p>
                )}
              </div>

              {globalError && (
                <p role="alert" className="text-sm text-rose-500 bg-blush/50 rounded-lg px-3 py-2">
                  {globalError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 rounded-card bg-purple-400 hover:bg-purple-500 disabled:opacity-60 text-white font-medium py-2.5 transition duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? 'Saving…' : 'Continue →'}
              </button>
            </form>
          )}

          {/* ── Step 2 ── */}
          {step === 2 && (
            <form onSubmit={handleStep2Submit} noValidate className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-gray-700">Your profile</h2>
              <p className="text-sm text-gray-500 -mt-2">
                Help us tailor workouts, meals, and self-care to you.
              </p>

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
                  value={step2.age}
                  onChange={(e) => setStep2({ ...step2, age: e.target.value })}
                  className={inputClass}
                />
                {step2Errors.age && <p className={errorClass}>{step2Errors.age}</p>}
              </div>

              {/* Height + Weight row */}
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
                    value={step2.heightCm}
                    onChange={(e) => setStep2({ ...step2, heightCm: e.target.value })}
                    className={inputClass}
                  />
                  {step2Errors.heightCm && <p className={errorClass}>{step2Errors.heightCm}</p>}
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
                    value={step2.weightKg}
                    onChange={(e) => setStep2({ ...step2, weightKg: e.target.value })}
                    className={inputClass}
                  />
                  {step2Errors.weightKg && <p className={errorClass}>{step2Errors.weightKg}</p>}
                </div>
              </div>

              {/* Fitness goal */}
              <div className="flex flex-col gap-1">
                <label htmlFor="fitnessGoal" className="text-sm text-gray-600 font-medium">
                  Fitness goal <span className="text-rose-400">*</span>
                </label>
                <select
                  id="fitnessGoal"
                  value={step2.fitnessGoal}
                  onChange={(e) => setStep2({ ...step2, fitnessGoal: e.target.value as FitnessGoal | '' })}
                  className={selectClass}
                >
                  <option value="">Select a goal…</option>
                  <option value="Strength">Strength</option>
                  <option value="WeightLoss">Weight Loss</option>
                  <option value="PCODReversal">PCOD Reversal</option>
                  <option value="Endurance">Endurance</option>
                </select>
                {step2Errors.fitnessGoal && <p className={errorClass}>{step2Errors.fitnessGoal}</p>}
              </div>

              {/* Experience level */}
              <div className="flex flex-col gap-1">
                <label htmlFor="experienceLevel" className="text-sm text-gray-600 font-medium">
                  Experience level <span className="text-rose-400">*</span>
                </label>
                <select
                  id="experienceLevel"
                  value={step2.experienceLevel}
                  onChange={(e) => setStep2({ ...step2, experienceLevel: e.target.value as ExperienceLevel | '' })}
                  className={selectClass}
                >
                  <option value="">Select a level…</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Expert">Expert</option>
                </select>
                {step2Errors.experienceLevel && (
                  <p className={errorClass}>{step2Errors.experienceLevel}</p>
                )}
              </div>

              {/* Food habit */}
              <div className="flex flex-col gap-1">
                <label htmlFor="foodHabit" className="text-sm text-gray-600 font-medium">
                  Food habit <span className="text-rose-400">*</span>
                </label>
                <select
                  id="foodHabit"
                  value={step2.foodHabit}
                  onChange={(e) => setStep2({ ...step2, foodHabit: e.target.value as FoodHabit | '' })}
                  className={selectClass}
                >
                  <option value="">Select a habit…</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="NonVegetarian">Non-Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                </select>
                {step2Errors.foodHabit && <p className={errorClass}>{step2Errors.foodHabit}</p>}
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
                  value={step2.foodAllergies}
                  onChange={(e) => setStep2({ ...step2, foodAllergies: e.target.value })}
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
                  value={step2.preferredCuisineRegion}
                  onChange={(e) => setStep2({ ...step2, preferredCuisineRegion: e.target.value })}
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
                  value={step2.selfCareRoutines}
                  onChange={(e) => setStep2({ ...step2, selfCareRoutines: e.target.value })}
                  className={inputClass}
                />
              </div>

              {globalError && (
                <p role="alert" className="text-sm text-rose-500 bg-blush/50 rounded-lg px-3 py-2">
                  {globalError}
                </p>
              )}

              <div className="flex gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 rounded-card border border-purple-300 text-purple-500 font-medium py-2.5 transition duration-200 hover:bg-lavender/60 active:scale-[0.98]"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] rounded-card bg-purple-400 hover:bg-purple-500 disabled:opacity-60 text-white font-medium py-2.5 transition duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {loading ? 'Saving…' : 'Get started 🌸'}
                </button>
              </div>
            </form>
          )}
        </ContentCard>
      </div>
    </div>
  );
}

// ─── Step dot indicator ────────────────────────────────────────────────────

function StepDot({ active, done, label }: { active: boolean; done: boolean; label: string }) {
  const base = 'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition duration-200 shrink-0';
  if (done) return <div className={`${base} bg-purple-400 text-white`}>✓</div>;
  if (active) return <div className={`${base} bg-purple-400 text-white`}>{label}</div>;
  return <div className={`${base} bg-purple-100 text-purple-300`}>{label}</div>;
}
