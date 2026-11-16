import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { newId } from './dates';
import type { FeelingEntry, MealEntry, Profile, ShotEntry, WaterEntry, WeightEntry } from './types';

type WithoutId<T> = Omit<T, 'id'>;

type State = {
  profile: Profile | null;
  shots: ShotEntry[];
  weights: WeightEntry[];
  meals: MealEntry[];
  water: WaterEntry[];
  feelings: FeelingEntry[];
  /** True once the user has seen the paywall at the end of onboarding. */
  paywallSeen: boolean;
  /** User agreed that meal photos are sent to our server and an AI provider for estimation. */
  aiConsent: boolean;
};

type Actions = {
  setProfile: (p: Profile) => void;
  updateProfile: (p: Partial<Profile>) => void;
  addShot: (e: WithoutId<ShotEntry>) => void;
  addWeight: (e: WithoutId<WeightEntry>) => void;
  addMeal: (e: WithoutId<MealEntry>) => void;
  addWater: (e: WithoutId<WaterEntry>) => void;
  addFeeling: (e: WithoutId<FeelingEntry>) => void;
  removeEntry: (kind: 'shots' | 'weights' | 'meals' | 'water' | 'feelings', id: string) => void;
  setPaywallSeen: () => void;
  setAiConsent: (v: boolean) => void;
  deleteAllData: () => void;
};

const initial: State = {
  profile: null,
  shots: [],
  weights: [],
  meals: [],
  water: [],
  feelings: [],
  paywallSeen: false,
  aiConsent: false,
};

/**
 * All health data stays on the device (AsyncStorage, included in the user's
 * iCloud/Google device backup). Nothing is sent to our servers except a meal
 * photo for estimation, which is not stored.
 */
export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      ...initial,
      setProfile: (profile) => set({ profile }),
      updateProfile: (p) => set((s) => (s.profile ? { profile: { ...s.profile, ...p } } : s)),
      addShot: (e) => set((s) => ({ shots: [...s.shots, { ...e, id: newId() }] })),
      addWeight: (e) => set((s) => ({ weights: [...s.weights, { ...e, id: newId() }] })),
      addMeal: (e) => set((s) => ({ meals: [...s.meals, { ...e, id: newId() }] })),
      addWater: (e) => set((s) => ({ water: [...s.water, { ...e, id: newId() }] })),
      addFeeling: (e) => set((s) => ({ feelings: [...s.feelings, { ...e, id: newId() }] })),
      removeEntry: (kind, id) =>
        set((s) => ({ [kind]: (s[kind] as { id: string }[]).filter((x) => x.id !== id) }) as Partial<State>),
      setPaywallSeen: () => set({ paywallSeen: true }),
      setAiConsent: (aiConsent) => set({ aiConsent }),
      deleteAllData: () => set({ ...initial }),
    }),
    {
      name: 'steady-data-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    },
  ),
);

/** True once persisted data has loaded from AsyncStorage. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useStore.persist.onFinishHydration(onChange),
    () => useStore.persist.hasHydrated(),
  );
}
