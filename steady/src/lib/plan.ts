import { DAY_MS, daysBetween, startOfDay } from './dates';
import { SITES, type InjectionSite, type Profile, type ShotEntry } from './types';

/**
 * Daily protein target. Common guidance for people losing weight on GLP-1
 * medication is about 1.2-1.6 g per kg of goal body weight; we use 1.4 g/kg
 * (about 0.64 g per lb) and clamp to a sensible range. Users can edit it.
 */
export function proteinGoal(goalWeightLb: number): number {
  const g = Math.round((goalWeightLb * 0.64) / 5) * 5;
  return Math.min(160, Math.max(60, g));
}

/** Daily water target in fl oz: about half the body weight in lb, clamped. */
export function waterGoal(weightLb: number): number {
  const oz = Math.round((weightLb * 0.5) / 8) * 8;
  return Math.min(120, Math.max(64, oz));
}

export function bmi(weightLb: number, heightIn: number): number {
  if (!heightIn) return 0;
  return Math.round(((703 * weightLb) / (heightIn * heightIn)) * 10) / 10;
}

export function lastShot(shots: ShotEntry[]): ShotEntry | undefined {
  return shots.reduce<ShotEntry | undefined>((acc, s) => (!acc || s.at > acc.at ? s : acc), undefined);
}

/** The date the next dose is due (start of day). */
export function nextShotDate(profile: Profile, shots: ShotEntry[], now = new Date()): Date {
  const today = startOfDay(now);
  const last = lastShot(shots);
  if (profile.frequency === 'daily') {
    if (last && daysBetween(new Date(last.at), now) === 0) return new Date(today.getTime() + DAY_MS);
    return today;
  }
  if (last) {
    const due = new Date(startOfDay(new Date(last.at)).getTime() + 7 * DAY_MS);
    return due < today ? today : due;
  }
  // No shot logged yet: the next occurrence of the chosen weekday (today counts).
  const jsWeekday = profile.shotWeekday - 1; // Date#getDay: 0 = Sunday
  const diff = (jsWeekday - today.getDay() + 7) % 7;
  return new Date(today.getTime() + diff * DAY_MS);
}

export function nextShotLabel(due: Date, now = new Date()): string {
  const d = daysBetween(now, due);
  if (d <= 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  return `In ${d} days`;
}

/** Rotate injection sites: suggest the one after the last used site. */
export function suggestedSite(shots: ShotEntry[]): InjectionSite {
  const last = lastShot(shots);
  if (!last) return SITES[0];
  const i = SITES.indexOf(last.site);
  return SITES[(i + 1) % SITES.length];
}
