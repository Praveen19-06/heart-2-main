// store/userProfile.ts
import { create } from 'zustand';

interface HeartRateEntry {
  value: number;
  timestamp: number;
}

interface UserProfile {
  fullName?: string;
  age?: number;
  weight?: number;
  height?: number;
  heartRate?: number;
  heartRateHistory: HeartRateEntry[];
}

interface UserProfileStore {
  profile: UserProfile;
  heartRateHistory: HeartRateEntry[];
  isLoading: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  addHeartRateEntry: (value: number) => Promise<void>;
  fetchHeartRateHistory: () => Promise<void>;
  resetError: () => void;
}

const API_BASE_URL = 'http://localhost:5000/api';

const useUserProfile = create<UserProfileStore>((set) => ({
  profile: { heartRateHistory: [] },
  heartRateHistory: [],
  isLoading: false,
  error: null,

  fetchProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/profile`);
      if (!response.ok) throw new Error('Failed to fetch profile');
      const data = await response.json();
      set({ profile: data });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      set({ isLoading: false });
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update profile');
      const updatedData = await response.json();
      set((state) => ({ profile: { ...state.profile, ...updatedData } }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Update failed' });
    } finally {
      set({ isLoading: false });
    }
  },

  addHeartRateEntry: async (value) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/heart-rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value }),
      });
      if (!response.ok) throw new Error('Failed to add heart rate');
      const newEntry = await response.json();
      set((state) => ({
        heartRateHistory: [...state.heartRateHistory, newEntry],
        profile: { 
          ...state.profile, 
          heartRate: newEntry.value 
        }
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Submission failed' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchHeartRateHistory: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/heart-rate`);
      if (!response.ok) throw new Error('Failed to fetch history');
      const data = await response.json();
      set({ heartRateHistory: data });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Fetch failed' });
    } finally {
      set({ isLoading: false });
    }
  },

  resetError: () => set({ error: null }),
}));

export { useUserProfile };