import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storeGet, storeSet } from '../lib/localStore';
import { useAuth } from '../contexts/AuthContext';
import { useCycle } from '../contexts/CycleContext';
import { sortTasks } from '../lib/taskSort';
import { ContentCard } from '../components/ContentCard';
import { ActionButton } from '../components/ActionButton';
import { NavBar } from '../components/NavBar';
import type { Task, Priority } from '../types/index';

const PRIORITIES: Priority[] = ['High', 'Moderate', 'Low'];

function deriveCtaLabel(name: string): string {
  const lower = name.toLowerCase();
  if (lower.startsWith('finish') || lower.startsWith('complete')) return name;
  if (lower.startsWith('work on') || lower.startsWith('start')) return name;
  return `Work on ${name}`;
}

function loadTasks(uid: string): Task[] {
  return Object.values(storeGet<Record<string, Task>>(uid, 'tasks') ?? {});
}

function saveTasks(uid: string, tasks: Task[]) {
  const map: Record<string, Task> = {};
  tasks.forEach(t => { map[t.id] = t; });
  storeSet(uid, 'tasks', map);
}

export function TasksPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { effectivePhase } = useCycle();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newName, setNewName] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('Moderate');
  const [newDeadline, setNewDeadline] = useState('');
  const [formErrors, setFormErrors] = useState<{ name?: string; deadline?: string }>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('Moderate');
  const [editDeadline, setEditDeadline] = useState('');
  const [editErrors, setEditErrors] = useState<{ name?: string; deadline?: string }>({});

  useEffect(() => {
    if (effectivePhase === null) navigate('/onboarding', { replace: true });
  }, [effectivePhase, navigate]);

  useEffect(() => {
    if (!user) return;
    setTasks(loadTasks(user.uid));
  }, [user]);

  if (effectivePhase === null) return null;

  const sortedIncomplete = sortTasks(tasks, effectivePhase);
  const completed = tasks.filter(t => t.completed);

  function validateTaskFields(name: string, deadline: string) {
    const errors: { name?: string; deadline?: string } = {};
    if (!name.trim()) errors.name = 'Task name is required.';
    if (!deadline) errors.deadline = 'Deadline is required.';
    return errors;
  }

  const handleCreate = () => {
    const errors = validateTaskFields(newName, newDeadline);
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    if (!user) return;
    const newTask: Task = {
      id: `task_${Date.now()}`,
      name: newName.trim(),
      priority: newPriority,
      deadline: newDeadline,
      completed: false,
      completedAt: null,
      createdAt: null as never,
      updatedAt: null as never,
    };
    const updated = [...tasks, newTask];
    setTasks(updated);
    saveTasks(user.uid, updated);
    setNewName(''); setNewPriority('Moderate'); setNewDeadline(''); setFormErrors({});
  };

  const handleComplete = (taskId: string) => {
    if (!user) return;
    const updated = tasks.map(t => t.id === taskId ? { ...t, completed: true } : t);
    setTasks(updated);
    saveTasks(user.uid, updated);
  };

  const handleDelete = (taskId: string) => {
    if (!user) return;
    const updated = tasks.filter(t => t.id !== taskId);
    setTasks(updated);
    saveTasks(user.uid, updated);
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id); setEditName(task.name);
    setEditPriority(task.priority); setEditDeadline(task.deadline); setEditErrors({});
  };

  const cancelEdit = () => { setEditingId(null); setEditErrors({}); };

  const handleSaveEdit = (taskId: string) => {
    const errors = validateTaskFields(editName, editDeadline);
    if (Object.keys(errors).length > 0) { setEditErrors(errors); return; }
    if (!user) return;
    const updated = tasks.map(t => t.id === taskId
      ? { ...t, name: editName.trim(), priority: editPriority, deadline: editDeadline }
      : t);
    setTasks(updated);
    saveTasks(user.uid, updated);
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/30 via-blush/20 to-sage/20">
      <NavBar />
      <main className="pb-20 md:pl-52 px-4 pt-8 max-w-2xl mx-auto md:mx-0">
        <h1 className="text-2xl font-bold text-gray-700 mb-6">Tasks ✅</h1>

        <ContentCard className="mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-4">New Task</p>
          <div className="flex flex-col gap-3">
            <div>
              <input type="text" value={newName}
                onChange={(e) => { setNewName(e.target.value); setFormErrors(p => ({ ...p, name: undefined })); }}
                placeholder="Task name (required)"
                className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-lavender transition-all duration-300" />
              {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
            </div>
            <div className="flex gap-3">
              <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as Priority)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-lavender transition-all duration-300">
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <div className="flex-1">
                <input type="date" value={newDeadline}
                  onChange={(e) => { setNewDeadline(e.target.value); setFormErrors(p => ({ ...p, deadline: undefined })); }}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-lavender transition-all duration-300" />
                {formErrors.deadline && <p className="text-xs text-red-500 mt-1">{formErrors.deadline}</p>}
              </div>
            </div>
            <button type="button" onClick={handleCreate}
              className="self-start px-5 py-2.5 rounded-full bg-lavender text-gray-800 text-sm font-semibold hover:scale-105 active:scale-95 transition-all duration-300">
              Add Task
            </button>
          </div>
        </ContentCard>

        {sortedIncomplete.length === 0
          ? <p className="text-gray-500 mb-6">No pending tasks — you're all caught up 🌙</p>
          : <div className="flex flex-col gap-4 mb-8">
            {sortedIncomplete.map(task => (
              <ContentCard key={task.id}>
                {editingId === task.id ? (
                  <div className="flex flex-col gap-3">
                    <div>
                      <input type="text" value={editName}
                        onChange={(e) => { setEditName(e.target.value); setEditErrors(p => ({ ...p, name: undefined })); }}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-lavender transition-all duration-300" />
                      {editErrors.name && <p className="text-xs text-red-500 mt-1">{editErrors.name}</p>}
                    </div>
                    <div className="flex gap-3">
                      <select value={editPriority} onChange={(e) => setEditPriority(e.target.value as Priority)}
                        className="flex-1 rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-lavender transition-all duration-300">
                        {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <div className="flex-1">
                        <input type="date" value={editDeadline}
                          onChange={(e) => { setEditDeadline(e.target.value); setEditErrors(p => ({ ...p, deadline: undefined })); }}
                          className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-lavender transition-all duration-300" />
                        {editErrors.deadline && <p className="text-xs text-red-500 mt-1">{editErrors.deadline}</p>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => handleSaveEdit(task.id)}
                        className="px-4 py-2 rounded-xl bg-lavender text-gray-800 text-sm font-semibold hover:scale-105 active:scale-95 transition-all duration-300">Save</button>
                      <button type="button" onClick={cancelEdit}
                        className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 transition-all duration-300">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <p className="text-base font-semibold text-gray-800">{task.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{task.priority} · Due {task.deadline}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button type="button" onClick={() => startEdit(task)}
                          className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-100 transition-all duration-200">Edit</button>
                        <button type="button" onClick={() => handleDelete(task.id)}
                          className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 transition-all duration-200">Delete</button>
                      </div>
                    </div>
                    <ActionButton label={deriveCtaLabel(task.name)} completedLabel="Completed ✔️"
                      actionId={`task-${task.id}`} completed={false} onActivate={() => handleComplete(task.id)} />
                  </div>
                )}
              </ContentCard>
            ))}
          </div>
        }

        {completed.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-600 mb-3">Completed</h2>
            <div className="flex flex-col gap-3">
              {completed.map(task => (
                <ContentCard key={task.id} className="opacity-70">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-gray-600 line-through">{task.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{task.priority} · Due {task.deadline}</p>
                    </div>
                    <button type="button" onClick={() => handleDelete(task.id)}
                      className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 transition-all duration-200 shrink-0">Delete</button>
                  </div>
                  <div className="mt-3">
                    <ActionButton label={deriveCtaLabel(task.name)} completedLabel="Completed ✔️"
                      actionId={`task-${task.id}`} completed={true} onActivate={() => {}} />
                  </div>
                </ContentCard>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default TasksPage;
