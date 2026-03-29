import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCycle } from '../contexts/CycleContext';
import { useProfile } from '../contexts/ProfileContext';
import { useCompletions } from '../contexts/CompletionContext';
import { filterWorkouts } from '../modules/workout/filter';
import { workoutCatalog } from '../data/workoutCatalog';
import { ContentCard } from '../components/ContentCard';
import { ActionButton } from '../components/ActionButton';
import { PhaseChip } from '../components/PhaseChip';
import { NavBar } from '../components/NavBar';

/**
 * Workout recommendations page filtered by phase, fitness goal, and experience level.
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6
 */
export function WorkoutPage() {
  const navigate = useNavigate();
  const { effectivePhase } = useCycle();
  const { profile } = useProfile();
  const { todayCompletions, markComplete, setTotalActions } = useCompletions();

  // Redirect to onboarding when no cycle data (Req 2.5)
  useEffect(() => {
    if (effectivePhase === null) {
      navigate('/onboarding', { replace: true });
    }
  }, [effectivePhase, navigate]);

  const recommendations =
    effectivePhase && profile
      ? filterWorkouts(workoutCatalog, effectivePhase, profile)
      : [];

  // Register action count for daily progress tracking (Req 12.1)
  useEffect(() => {
    setTotalActions(recommendations.length);
  }, [recommendations.length, setTotalActions]);

  if (effectivePhase === null) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/30 via-blush/20 to-baby-blue/20">
      <NavBar />

      <main className="pb-20 md:pl-52 px-4 pt-8 max-w-2xl mx-auto md:mx-0">
        <h1 className="text-2xl font-bold text-gray-700 mb-2">Workout 💪</h1>

        {effectivePhase && (
          <div className="mb-6">
            <PhaseChip phase={effectivePhase} />
          </div>
        )}

        {recommendations.length === 0 ? (
          <p className="text-gray-500">No workouts found for your current profile. Try updating your preferences.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {recommendations.map((item) => (
              <ContentCard key={item.id}>
                <h2 className="text-base font-semibold text-gray-800 mb-1">{item.name}</h2>
                <p className="text-sm text-gray-500 mb-4">{item.description}</p>
                <ActionButton
                  label={item.ctaLabel}
                  completedLabel="Completed ✔️"
                  actionId={item.id}
                  completed={!!todayCompletions[item.id]}
                  onActivate={() => markComplete(item.id)}
                />
              </ContentCard>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default WorkoutPage;
