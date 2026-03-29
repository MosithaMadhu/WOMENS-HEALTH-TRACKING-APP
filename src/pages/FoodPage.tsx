import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCycle } from '../contexts/CycleContext';
import { useProfile } from '../contexts/ProfileContext';
import { useCompletions } from '../contexts/CompletionContext';
import { filterFoods } from '../modules/food/filter';
import { foodCatalog } from '../data/foodCatalog';
import { ContentCard } from '../components/ContentCard';
import { ActionButton } from '../components/ActionButton';
import { PhaseChip } from '../components/PhaseChip';
import { NavBar } from '../components/NavBar';

/**
 * Food recommendations page filtered by phase, food habit, allergens, and cuisine region.
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9
 */
export function FoodPage() {
  const navigate = useNavigate();
  const { effectivePhase } = useCycle();
  const { profile } = useProfile();
  const { todayCompletions, markComplete, setTotalActions } = useCompletions();

  const isMenstruation = effectivePhase === 'Menstruation';

  // Redirect to onboarding when no cycle data (Req 2.5)
  useEffect(() => {
    if (effectivePhase === null) {
      navigate('/onboarding', { replace: true });
    }
  }, [effectivePhase, navigate]);

  const recommendations =
    effectivePhase && profile
      ? filterFoods(foodCatalog, effectivePhase, profile)
      : [];

  // Register action count for daily progress tracking (Req 12.1)
  useEffect(() => {
    setTotalActions(recommendations.length);
  }, [recommendations.length, setTotalActions]);

  if (effectivePhase === null) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blush/30 via-lavender/20 to-baby-blue/20">
      <NavBar />

      <main className="pb-20 md:pl-52 px-4 pt-8 max-w-2xl mx-auto md:mx-0">
        <h1 className="text-2xl font-bold text-gray-700 mb-2">Food 🥗</h1>

        {effectivePhase && (
          <div className="mb-4">
            <PhaseChip phase={effectivePhase} />
          </div>
        )}

        {/* Menstruation gentle nourishment banner — Req 6.5, 6.6 */}
        {isMenstruation && (
          <div className="mb-6 bg-blush/40 border border-blush rounded-card px-5 py-3 flex items-center gap-3">
            <span className="text-lg">🌸</span>
            <p className="text-sm text-gray-700 font-medium">
              Gentle nourishment phase – enjoy up to 10% off
            </p>
            <span className="ml-auto bg-pink-200 text-pink-700 text-xs font-semibold px-2 py-0.5 rounded-full">
              10% off
            </span>
          </div>
        )}

        {recommendations.length === 0 ? (
          <p className="text-gray-500">No food items found for your current profile. Try updating your preferences.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {recommendations.map((item) => (
              <ContentCard key={item.id}>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h2 className="text-base font-semibold text-gray-800">{item.name}</h2>
                  {/* Discount badge per item during Menstruation — Req 6.6 */}
                  {isMenstruation && (
                    <span className="shrink-0 bg-pink-100 text-pink-600 text-xs font-semibold px-2 py-0.5 rounded-full">
                      10% off
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-4">{item.description}</p>
                <div className="flex flex-wrap gap-2">
                  <ActionButton
                    label={item.ctaLabel}
                    completedLabel="Done ✨"
                    actionId={item.id}
                    completed={!!todayCompletions[item.id]}
                    onActivate={() => markComplete(item.id)}
                  />
                  {/* Zomato button per item during Menstruation — Req 6.5, 6.7 */}
                  {isMenstruation && (
                    <button
                      type="button"
                      onClick={() => window.open('https://www.zomato.com', '_blank')}
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-semibold bg-red-100 text-red-600 hover:bg-red-200 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
                    >
                      Order this on Zomato 🍽️
                    </button>
                  )}
                </div>
              </ContentCard>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default FoodPage;
