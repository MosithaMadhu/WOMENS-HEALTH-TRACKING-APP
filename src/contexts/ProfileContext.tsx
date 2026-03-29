import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { storeGet, storeSet } from '../lib/localStore';
import { useAuth } from './AuthContext';
import type { UserProfile } from '../types/index';

const REQUIRED_FIELDS: (keyof UserProfile)[] = [
  'age', 'heightCm', 'weightKg', 'fitnessGoal', 'experienceLevel', 'foodHabit',
];

export function validateProfile(data: Partial<UserProfile>): string[] {
  const errors: string[] = [];
  for (const field of REQUIRED_FIELDS) {
    const value = data[field];
    if (value === undefined || value === null || value === '') {
      errors.push(`${field} is required`);
    }
  }
  return errors;
}

interface ProfileContextValue {
  profile: UserProfile | null;
  saveProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!user) { setProfile(null); return; }
    const stored = storeGet<UserProfile>(user.uid, 'profile');
    setProfile(stored);
  }, [user]);

  const saveProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const errors = validateProfile(data);
    if (errors.length > 0) throw new Error(errors.join('; '));
    const merged = { ...(profile ?? {}), ...data } as UserProfile;
    storeSet(user.uid, 'profile', merged);
    setProfile(merged);
  };

  return (
    <ProfileContext.Provider value={{ profile, saveProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used within a ProfileProvider');
  return ctx;
}

export default ProfileContext;
