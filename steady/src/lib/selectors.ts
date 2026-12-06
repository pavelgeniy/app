import { isToday } from './dates';
import type { MealEntry, WaterEntry, WeightEntry } from './types';

export function todayProtein(meals: MealEntry[]): number {
  return meals.filter((m) => isToday(m.at)).reduce((a, m) => a + m.proteinG, 0);
}

export function todayWater(water: WaterEntry[]): number {
  return water.filter((w) => isToday(w.at)).reduce((a, w) => a + w.oz, 0);
}

export function latestWeight(weights: WeightEntry[]): WeightEntry | undefined {
  return weights.reduce<WeightEntry | undefined>((acc, w) => (!acc || w.at > acc.at ? w : acc), undefined);
}

/** Consecutive days (ending yesterday or today) where logged protein reached the goal. */
export function proteinStreak(meals: MealEntry[], goal: number, now = new Date()): number {
  const byDay = new Map<string, number>();
  for (const m of meals) {
    const k = new Date(m.at).toDateString();
    byDay.set(k, (byDay.get(k) ?? 0) + m.proteinG);
  }
  let streak = 0;
  const d = new Date(now);
  if ((byDay.get(d.toDateString()) ?? 0) < goal) d.setDate(d.getDate() - 1);
  while ((byDay.get(d.toDateString()) ?? 0) >= goal) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
