/**
 * Simple localStorage-based data store replacing Firebase.
 * All data is keyed by userId (email-derived).
 */

export interface LocalUser {
  uid: string;
  email: string;
  passwordHash: string; // simple base64, not real crypto — demo only
}

// ─── Auth helpers ──────────────────────────────────────────────────────────

function hashPassword(password: string): string {
  return btoa(password);
}

function getUsers(): Record<string, LocalUser> {
  return JSON.parse(localStorage.getItem('neel_users') ?? '{}');
}

function saveUsers(users: Record<string, LocalUser>) {
  localStorage.setItem('neel_users', JSON.stringify(users));
}

export function registerUser(email: string, password: string): LocalUser {
  const users = getUsers();
  const key = email.toLowerCase();
  if (users[key]) throw new Error('auth/email-already-in-use');
  const user: LocalUser = {
    uid: `uid_${key.replace(/[^a-z0-9]/g, '_')}`,
    email,
    passwordHash: hashPassword(password),
  };
  users[key] = user;
  saveUsers(users);
  return user;
}

export function loginUser(email: string, password: string): LocalUser {
  const users = getUsers();
  const key = email.toLowerCase();
  const user = users[key];
  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new Error('auth/wrong-password');
  }
  return user;
}

export function getCurrentUser(): LocalUser | null {
  const raw = sessionStorage.getItem('neel_current_user');
  return raw ? JSON.parse(raw) : null;
}

export function setCurrentUser(user: LocalUser | null) {
  if (user) {
    sessionStorage.setItem('neel_current_user', JSON.stringify(user));
  } else {
    sessionStorage.removeItem('neel_current_user');
  }
}

// ─── Generic data store ────────────────────────────────────────────────────

function storeKey(uid: string, collection: string): string {
  return `neel_${uid}_${collection}`;
}

export function storeGet<T>(uid: string, collection: string): T | null {
  const raw = localStorage.getItem(storeKey(uid, collection));
  return raw ? JSON.parse(raw) : null;
}

export function storeSet<T>(uid: string, collection: string, data: T) {
  localStorage.setItem(storeKey(uid, collection), JSON.stringify(data));
}

// ─── Tasks collection (array) ──────────────────────────────────────────────

export function getTasks(uid: string) {
  return storeGet<Record<string, object>>(uid, 'tasks') ?? {};
}

export function saveTasks(uid: string, tasks: Record<string, object>) {
  storeSet(uid, 'tasks', tasks);
}
