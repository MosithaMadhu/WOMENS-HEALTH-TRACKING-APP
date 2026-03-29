import { compareAsc, parseISO } from 'date-fns';
import type { Task, Phase, Priority } from '../types/index';

const priorityOrder: Record<Priority, number> = { High: 0, Moderate: 1, Low: 2 };

const phaseEnergyOrder: Record<Phase, Record<Priority, number>> = {
  Ovulation:    { High: 0, Moderate: 1, Low: 2 },
  Follicular:   { High: 0, Moderate: 1, Low: 2 },
  Luteal:       { High: 2, Moderate: 0, Low: 1 },
  Menstruation: { High: 2, Moderate: 1, Low: 0 },
};

export function sortTasks(tasks: Task[], phase: Phase): Task[] {
  return [...tasks]
    .filter(t => !t.completed)
    .sort((a, b) => {
      // 1. Deadline proximity (nearest first)
      const deadlineDiff = compareAsc(parseISO(a.deadline), parseISO(b.deadline));
      if (deadlineDiff !== 0) return deadlineDiff;
      // 2. Priority
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      // 3. Phase energy alignment
      return phaseEnergyOrder[phase][a.priority] - phaseEnergyOrder[phase][b.priority];
    });
}

export function getUrgentTask(tasks: Task[]): Task | null {
  const highIncomplete = tasks.filter(t => !t.completed && t.priority === 'High');
  if (highIncomplete.length === 0) return null;
  return highIncomplete.reduce((earliest, t) =>
    compareAsc(parseISO(t.deadline), parseISO(earliest.deadline)) < 0 ? t : earliest
  );
}
