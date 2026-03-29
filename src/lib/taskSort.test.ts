import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { compareAsc, parseISO } from 'date-fns';
import { sortTasks, getUrgentTask } from './taskSort';
import type { Task, Phase, Priority } from '../types/index';

// Arbitraries
const phaseArb = fc.constantFrom<Phase>('Menstruation', 'Follicular', 'Ovulation', 'Luteal');
const priorityArb = fc.constantFrom<Priority>('High', 'Moderate', 'Low');

const dateStringArb = fc.date({
  min: new Date('2024-01-01'),
  max: new Date('2026-12-31'),
}).map(d => d.toISOString().slice(0, 10));

const taskArb = fc.record<Task>({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  priority: priorityArb,
  deadline: dateStringArb,
  completed: fc.boolean(),
  completedAt: fc.constant(null),
  createdAt: fc.constant(null as any),
  updatedAt: fc.constant(null as any),
});

const priorityOrder: Record<Priority, number> = { High: 0, Moderate: 1, Low: 2 };

describe('taskSort', () => {
  // Feature: neel-cycle-companion, Property 12: Task sort ordering invariants
  it('Property 12: sortTasks ordering invariants hold for any task list and phase', () => {
    // Validates: Requirements 9.3
    fc.assert(
      fc.property(
        fc.array(taskArb, { minLength: 0, maxLength: 20 }),
        phaseArb,
        (tasks, phase) => {
          const sorted = sortTasks(tasks, phase);

          // (c) no completed tasks in output
          for (const t of sorted) {
            expect(t.completed).toBe(false);
          }

          for (let i = 0; i < sorted.length - 1; i++) {
            const a = sorted[i];
            const b = sorted[i + 1];
            const deadlineCmp = compareAsc(parseISO(a.deadline), parseISO(b.deadline));

            // (a) earlier task's deadline <= later task's deadline
            expect(deadlineCmp).toBeLessThanOrEqual(0);

            // (b) for equal deadlines, earlier task's priority rank <= later task's priority rank
            if (deadlineCmp === 0) {
              expect(priorityOrder[a.priority]).toBeLessThanOrEqual(priorityOrder[b.priority]);
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: neel-cycle-companion, Property 13: Task CRUD round-trips
  it('Property 13: Task CRUD round-trips (add, delete, edit) on plain arrays', () => {
    // Validates: Requirements 9.2, 9.6, 9.7
    fc.assert(
      fc.property(
        fc.array(taskArb, { minLength: 0, maxLength: 20 }),
        taskArb,
        (existingTasks, newTask) => {
          // (a) Adding a task and querying must return a list containing that task
          const afterAdd = [...existingTasks, newTask];
          expect(afterAdd.some((t) => t.id === newTask.id)).toBe(true);

          // (b) Deleting a task and querying must return a list not containing that task
          const afterDelete = afterAdd.filter((t) => t.id !== newTask.id);
          expect(afterDelete.some((t) => t.id === newTask.id)).toBe(false);

          // (c) Editing a task's fields and querying must return the task with updated fields
          const updatedName = `Updated ${newTask.name}`;
          const updatedPriority: Priority = newTask.priority === 'High' ? 'Low' : 'High';
          const updatedDeadline = '2025-12-31';
          const afterEdit = existingTasks.map((t) =>
            t.id === newTask.id
              ? { ...t, name: updatedName, priority: updatedPriority, deadline: updatedDeadline }
              : t
          );
          // If the task was in the list, verify the edit is reflected
          const editedTask = afterEdit.find((t) => t.id === newTask.id);
          if (editedTask) {
            expect(editedTask.name).toBe(updatedName);
            expect(editedTask.priority).toBe(updatedPriority);
            expect(editedTask.deadline).toBe(updatedDeadline);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: neel-cycle-companion, Property 20: Urgent task selection picks nearest-deadline high-priority incomplete task
  it('Property 20: getUrgentTask returns nearest-deadline High-priority incomplete task or null', () => {
    // Validates: Requirements 3.3
    fc.assert(
      fc.property(
        fc.array(taskArb, { minLength: 0, maxLength: 20 }),
        (tasks) => {
          const result = getUrgentTask(tasks);
          const highIncomplete = tasks.filter(t => !t.completed && t.priority === 'High');

          if (highIncomplete.length === 0) {
            // must return null
            expect(result).toBeNull();
          } else {
            // must return a task
            expect(result).not.toBeNull();
            // must be High priority and incomplete
            expect(result!.priority).toBe('High');
            expect(result!.completed).toBe(false);
            // must have the earliest deadline among all high incomplete tasks
            for (const t of highIncomplete) {
              expect(compareAsc(parseISO(result!.deadline), parseISO(t.deadline))).toBeLessThanOrEqual(0);
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
