import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PreferencesState {
  /** The schedule region last picked on the home page, such as "us". */
  regionId: string | null;
  setRegionId: (regionId: string) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      regionId: null,
      setRegionId: (regionId) => set({ regionId }),
    }),
    { name: 'episodic-preferences', version: 1 },
  ),
);
