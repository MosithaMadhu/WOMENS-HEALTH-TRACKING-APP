import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storeGet } from '../lib/localStore';
import { useAuth } from '../contexts/AuthContext';
import { useCycle } from '../contexts/CycleContext';
import { useCompletions } from '../contexts/CompletionContext';
import { getUrgentTask } from '../lib/taskSort';
import { PhaseChip } from '../components/PhaseChip';
import { ProgressRing } from '../components/ProgressRing';
import { NavBar } from '../components/NavBar';
import type { Phase, Task } from '../types/index';

const compliments: Record<Phase, string> = {
  Menstruation: 'Rest is productive. Your body is doing incredible work. 🌸',
  Follicular:   'New energy is rising. This is your time to explore and create. ✨',
  Ovulation:    "You're at your peak — radiant, confident, and unstoppable. 🌟",
  Luteal:       'Slow down and honour your inner wisdom. You know what you need. 🌙',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { effectivePhase } = useCycle();
  const { dailyProgress } = useCompletions();
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (effectivePhase === null) navigate('/onboarding', { replace: true });
  }, [effectivePhase, navigate]);

  useEffect(() => {
    if (!user) return;
    const map = storeGet<Record<string, Task>>(user.uid, 'tasks') ?? {};
    setTasks(Object.values(map));
  }, [user]);

  if (effectivePhase === null) return null;

  const urgentTask = getUrgentTask(tasks);

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/30 via-blush/20 to-baby-blue/20">
      <NavBar />
      <main className="pb-20 md:pl-52 px-4 pt-8 max-w-2xl mx-auto md:mx-0">
        <h1 className="text-2xl font-bold text-gray-700 mb-6">Good day 🌿</h1>

        <section className="mb-6">
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Current Phase</p>
          <PhaseChip phase={effectivePhase} />
        </section>

        <section className="mb-6 bg-white rounded-card shadow-card p-5">
          <p className="text-sm text-gray-500 mb-1">Today's affirmation</p>
          <p className="text-base text-gray-700 leading-relaxed">{compliments[effectivePhase]}</p>
        </section>

        <section className="mb-6 bg-white rounded-card shadow-card p-5">
          <p className="text-sm text-gray-500 mb-2">Most urgent task</p>
          {urgentTask ? (
            <div>
              <p className="font-semibold text-gray-800">{urgentTask.name}</p>
              <p className="text-xs text-gray-400 mt-1">Due {urgentTask.deadline} · {urgentTask.priority} priority</p>
            </div>
          ) : (
            <p className="text-gray-600">You're all caught up — rest and recharge 🌙</p>
          )}
        </section>

        <section className="bg-white rounded-card shadow-card p-5 flex items-center gap-6">
          <ProgressRing percentage={dailyProgress} size={88} />
          <div>
            <p className="text-sm text-gray-500 mb-1">Today's progress</p>
            {dailyProgress === 100
              ? <p className="text-base font-medium text-purple-600">You showed up for yourself today 🌸</p>
              : <p className="text-base text-gray-700">{dailyProgress}% of today's actions complete</p>
            }
          </div>
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;
