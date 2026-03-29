import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { format } from 'date-fns';
import { storeGet, storeSet } from '../lib/localStore';
import { useAuth } from './AuthContext';
import { computePhase, dayOfCycle } from '../lib/cycle';
import type { Phase } from '../types/index';

interface CycleData {
  cycleStartDate: string;
  cycleLength: number;
  manualPhaseOverride: Phase | null;
}

interface CycleContextValue {
  cycleStartDate: string | null;
  cycleLength: number;
  currentPhase: Phase | null;
  dayOfCycle: number | null;
  manualPhaseOverride: Phase | null;
  effectivePhase: Phase | null;
  saveCycleData: (startDate: string, length: number) => Promise<void>;
  setManualOverride: (phase: Phase | null) => Promise<void>;
}

const CycleContext = createContext<CycleContextValue | null>(null);

export function CycleProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cycleStartDate, setCycleStartDate] = useState<string | null>(null);
  const [cycleLength, setCycleLength] = useState(28);
  const [manualPhaseOverride, setManualPhaseOverrideState] = useState<Phase | null>(null);

  useEffect(() => {
    if (!user) {
      setCycleStartDate(null);
      setCycleLength(28);
      setManualPhaseOverrideState(null);
      return;
    }
    const data = storeGet<CycleData>(user.uid, 'cycle');
    if (data) {
      setCycleStartDate(data.cycleStartDate ?? null);
      setCycleLength(data.cycleLength ?? 28);
      setManualPhaseOverrideState(data.manualPhaseOverride ?? null);
    } else {
      setCycleStartDate(null);
      setCycleLength(28);
      setManualPhaseOverrideState(null);
    }
  }, [user]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const currentPhase: Phase | null = cycleStartDate
    ? computePhase(cycleStartDate, cycleLength, today)
    : null;
  const currentDayOfCycle: number | null = cycleStartDate
    ? dayOfCycle(cycleStartDate, cycleLength, today)
    : null;
  const effectivePhase: Phase | null = manualPhaseOverride ?? currentPhase;

  const saveCycleData = async (startDate: string, length: number) => {
    if (!user) return;
    const data: CycleData = { cycleStartDate: startDate, cycleLength: length, manualPhaseOverride };
    storeSet(user.uid, 'cycle', data);
    setCycleStartDate(startDate);
    setCycleLength(length);
  };

  const setManualOverride = async (phase: Phase | null) => {
    if (!user) return;
    const existing = storeGet<CycleData>(user.uid, 'cycle') ?? { cycleStartDate: cycleStartDate ?? '', cycleLength, manualPhaseOverride: null };
    storeSet(user.uid, 'cycle', { ...existing, manualPhaseOverride: phase });
    setManualPhaseOverrideState(phase);
  };

  return (
    <CycleContext.Provider value={{
      cycleStartDate, cycleLength, currentPhase,
      dayOfCycle: currentDayOfCycle, manualPhaseOverride,
      effectivePhase, saveCycleData, setManualOverride,
    }}>
      {children}
    </CycleContext.Provider>
  );
}

export function useCycle(): CycleContextValue {
  const ctx = useContext(CycleContext);
  if (!ctx) throw new Error('useCycle must be used within a CycleProvider');
  return ctx;
}

export default CycleContext;
