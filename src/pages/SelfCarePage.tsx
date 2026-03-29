import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCycle } from '../contexts/CycleContext';
import { useProfile } from '../contexts/ProfileContext';
import { useCompletions } from '../contexts/CompletionContext';
import { filterSelfCare } from '../modules/selfcare/filter';
import { selfCareCatalog } from '../data/selfCareCatalog';
import { ContentCard } from '../components/ContentCard';
import { ActionButton } from '../components/ActionButton';
import { PhaseChip } from '../components/PhaseChip';
import { NavBar } from '../components/NavBar';

/**
 * Self-care recommendations page filtered by phase, with custom routine support.
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5
 */
export function SelfCarePage() {
  const navigate = useNavigate();
  const { effectivePhase } = useCycle();
  const { profile, saveProfile } = useProfile();
  const { todayCompletions, markComplete, setTotalActions } = useCompletions();

  const [customInput, setCustomInput] = useState('');
  const [saving, setSaving] = useState(false);

  // Redirect to onboarding when no cycle data (Req 2.5)
  useEffect(() => {
    if (effectivePhase === null) {
      navigate('/onboarding', { replace: true });
    }
  }, [effectivePhase, navigate]);

  const recommendations =
    effectivePhase && profile
      ? filterSelfCare(selfCareCatalog, effectivePhase, profile)
      : [];

  // Register action count for daily progress tracking (Req 12.1)
  useEffect(() => {
    setTotalActions(recommendations.length);
  }, [recommendations.length, setTotalActions]);

  if (effectivePhase === null) return null;

  // Append custom routine to profile.selfCareRoutines (Req 8.5)
  const handleAddRoutine = async () => {
    const trimmed = customInput.trim();
    if (!trimmed || !profile) return;
    setSaving(true);
    try {
      const existing = profile.selfCareRoutines ?? [];
      if (!existing.includes(trimmed)) {
        await saveProfile({ ...profile, selfCareRoutines: [...existing, trimmed] });
      }
      setCustomInput('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blush/30 via-lavender/20 to-sage-green/20">
      <NavBar />

      <main className="pb-20 md:pl-52 px-4 pt-8 max-w-2xl mx-auto md:mx-0">
        <h1 className="text-2xl font-bold text-gray-700 mb-2">Self-Care 🌸</h1>

        {effectivePhase && (
          <div className="mb-6">
            <PhaseChip phase={effectivePhase} />
          </div>
        )}

        {/* Add custom routine — Req 8.5 */}
        <ContentCard className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-3">Add a custom routine</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddRoutine()}
              placeholder="e.g. Evening journaling"
              className="flex-1 rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-lavender transition-all duration-300"
            />
            <button
              type="button"
              disabled={saving || !customInput.trim()}
              onClick={handleAddRoutine}
              className="px-4 py-2 rounded-xl bg-lavender text-gray-800 text-sm font-semibold hover:scale-105 active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving…' : 'Add'}
            </button>
          </div>
        </ContentCard>

        {recommendations.length === 0 ? (
          <p className="text-gray-500">No self-care suggestions found for your current phase.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {recommendations.map((item) => (
              <ContentCard key={item.id}>
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-base font-semibold text-gray-800">{item.name}</h2>
                  {item.isCustom && (
                    <span className="text-xs bg-lavender text-gray-600 px-2 py-0.5 rounded-full">
                      Custom
                    </span>
                  )}
                </div>
                <ActionButton
                  label={item.ctaLabel}
                  completedLabel="Done ✨"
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

export default SelfCarePage;
