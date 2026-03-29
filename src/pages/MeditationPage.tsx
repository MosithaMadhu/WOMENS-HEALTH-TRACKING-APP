import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCycle } from '../contexts/CycleContext';
import { useCompletions } from '../contexts/CompletionContext';
import { filterMeditations } from '../modules/meditation/filter';
import { meditationCatalog } from '../data/meditationCatalog';
import { ContentCard } from '../components/ContentCard';
import { ActionButton } from '../components/ActionButton';
import { PhaseChip } from '../components/PhaseChip';
import { NavBar } from '../components/NavBar';

/**
 * Meditation and breathwork recommendations page filtered by phase and duration range.
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5
 */
export function MeditationPage() {
  const navigate = useNavigate();
  const { effectivePhase } = useCycle();
  const { todayCompletions, markComplete, setTotalActions } = useCompletions();

  // Redirect to onboarding when no cycle data (Req 2.5)
  useEffect(() => {
    if (effectivePhase === null) {
      navigate('/onboarding', { replace: true });
    }
  }, [effectivePhase, navigate]);

  const recommendations = effectivePhase
    ? filterMeditations(meditationCatalog, effectivePhase)
    : [];

  // Register action count for daily progress tracking (Req 12.1)
  useEffect(() => {
    setTotalActions(recommendations.length);
  }, [recommendations.length, setTotalActions]);

  if (effectivePhase === null) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-baby-blue/30 via-lavender/20 to-blush/20">
      <NavBar />

      <main className="pb-20 md:pl-52 px-4 pt-8 max-w-2xl mx-auto md:mx-0">
        <h1 className="text-2xl font-bold text-gray-700 mb-2">Meditation 🧘</h1>

        {effectivePhase && (
          <div className="mb-6">
            <PhaseChip phase={effectivePhase} />
          </div>
        )}

        {recommendations.length === 0 ? (
          <p className="text-gray-500">No meditation sessions found for your current phase.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {recommendations.map((item) => (
              <ContentCard key={item.id}>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-base font-semibold text-gray-800">{item.name}</h2>
                  <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    {item.durationMinutes} min
                  </span>
                </div>
                {item.technique && (
                  <p className="text-xs text-purple-500 font-medium mb-2">{item.technique}</p>
                )}
                <div className="mt-3">
                  <ActionButton
                    label={item.ctaLabel}
                    completedLabel="Completed ✔️"
                    actionId={item.id}
                    completed={!!todayCompletions[item.id]}
                    onActivate={() => markComplete(item.id)}
                  />
                </div>
              </ContentCard>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MeditationPage;
