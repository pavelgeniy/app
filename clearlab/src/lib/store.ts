import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { newId } from './dates';
import { deviceLanguage, type Lang } from './i18n/langs';
import type { Person, Report } from './types';

type State = {
  onboarded: boolean;
  language: Lang;
  people: Person[];
  activePersonId: string;
  reports: Report[];
  /** Number of AI scans used; the free plan includes FREE_SCANS. */
  scansUsed: number;
  paywallSeen: boolean;
  /** User explicitly agreed that report images are sent to our server and an AI provider. */
  aiConsent: boolean;
};

type Actions = {
  finishOnboarding: (firstName: string) => void;
  setLanguage: (l: Lang) => void;
  addPerson: (p: Omit<Person, 'id'>) => string;
  updatePerson: (id: string, p: Partial<Person>) => void;
  removePerson: (id: string) => void;
  setActivePerson: (id: string) => void;
  addReport: (r: Omit<Report, 'id' | 'createdAt'>) => string;
  removeReport: (id: string) => void;
  countScan: () => void;
  setPaywallSeen: () => void;
  setAiConsent: (v: boolean) => void;
  deleteAllData: () => void;
};

export const FREE_SCANS = 1;

const initial = (): State => ({
  onboarded: false,
  language: deviceLanguage(),
  people: [],
  activePersonId: '',
  reports: [],
  scansUsed: 0,
  paywallSeen: false,
  aiConsent: false,
});

/**
 * All results stay on the device (AsyncStorage, included in the user's own
 * phone backup). Report images go to our server only for reading and are not stored.
 */
export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial(),
      finishOnboarding: (firstName) => {
        const id = newId();
        set({
          onboarded: true,
          people: [{ id, name: firstName.trim(), sex: 'unspecified', birthYear: null }],
          activePersonId: id,
        });
      },
      setLanguage: (language) => set({ language }),
      addPerson: (p) => {
        const id = newId();
        set((s) => ({ people: [...s.people, { ...p, id }], activePersonId: id }));
        return id;
      },
      updatePerson: (id, p) => set((s) => ({ people: s.people.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      removePerson: (id) => {
        const s = get();
        if (s.people.length <= 1) return;
        const people = s.people.filter((p) => p.id !== id);
        set({
          people,
          reports: s.reports.filter((r) => r.personId !== id),
          activePersonId: s.activePersonId === id ? people[0].id : s.activePersonId,
        });
      },
      setActivePerson: (activePersonId) => set({ activePersonId }),
      addReport: (r) => {
        const id = newId();
        set((s) => ({ reports: [...s.reports, { ...r, id, createdAt: new Date().toISOString() }] }));
        return id;
      },
      removeReport: (id) => set((s) => ({ reports: s.reports.filter((r) => r.id !== id) })),
      countScan: () => set((s) => ({ scansUsed: s.scansUsed + 1 })),
      setPaywallSeen: () => set({ paywallSeen: true }),
      setAiConsent: (aiConsent) => set({ aiConsent }),
      deleteAllData: () => set({ ...initial(), language: get().language }),
    }),
    {
      name: 'clearlab-data-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    },
  ),
);

export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useStore.persist.onFinishHydration(onChange),
    () => useStore.persist.hasHydrated(),
  );
}

export function useActivePerson(): Person | undefined {
  return useStore((s) => s.people.find((p) => p.id === s.activePersonId) ?? s.people[0]);
}

/** Reports of the active person, newest first. */
export function usePersonReports(): Report[] {
  const reports = useStore((s) => s.reports);
  const person = useActivePerson();
  return reports.filter((r) => r.personId === person?.id).sort((a, b) => b.date.localeCompare(a.date));
}
