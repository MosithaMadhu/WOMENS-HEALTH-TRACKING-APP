import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { format } from 'date-fns';
import { storeGet, storeSet } from '../lib/localStore';
import { useAuth } from './AuthContext';
import { computeDailyProgress } from '../lib/progress';

interface CompletionContextValue {
  todayCompletions: Record<string, boolean>;
  markComplete: (actionId: string) => Promise<void>;
  dailyProgress: number;
  totalActionsToday: number;
  setTotalActions: (n: number) => void;
}

const CompletionContext = createContext<CompletionContextValue | null>(null);

export function CompletionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [todayCompletions, setTodayCompletions] = useState<Record<string, boolean>>({});
  const [totalActionsToday, setTotalActionsToday] = useState(0);

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (!user) { setTodayCompletions({}); return; }
    const stored = storeGet<Record<string, boolean>>(user.uid, `completions_${today}`);
    setTodayCompletions(stored ?? {});
  }, [user, today]);

  const markComplete = useCallback(async (actionId: string) => {
    if (!user) return;
    setTodayCompletions(prev => {
      const updated = { ...prev, [actionId]: true };
      storeSet(user.uid, `completions_${today}`, updated);
      return updated;
    });
  }, [user, today]);

  const setTotalActions = useCallback((n: number) => {
    setTotalActionsToday(n);
  }, []);

  const dailyProgress = computeDailyProgress(todayCompletions, totalActionsToday);

  return (
    <CompletionContext.Provider value={{
      todayCompletions, markComplete, dailyProgress, totalActionsToday, setTotalActions,
    }}>
      {children}
    </CompletionContext.Provider>
  );
}

export function useCompletions(): CompletionContextValue {
  const ctx = useContext(CompletionContext);
  if (!ctx) throw new Error('useCompletions must be used within a CompletionProvider');
  return ctx;
}

export default CompletionContext;
