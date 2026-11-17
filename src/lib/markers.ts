import type { T } from './i18n';
import { CATEGORIES, type Category, type Flag, type Marker, type Report } from './types';

/** Lowercase, drop punctuation and common prefixes so "LDL-Cholesterol" and "LDL cholesterol" match. */
export function markerKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9а-яёіїєґ%]+/gi, ' ')
    .replace(/\b(serum|plasma)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseNumber(s: string): number | null {
  const m = s.replace(',', '.').match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

/** Computes the flag from the value and range when the lab did not print one. */
export function computeFlag(value: number | null, low: number | null, high: number | null): Flag {
  if (value === null) return 'unknown';
  if (low !== null && value < low) return 'low';
  if (high !== null && value > high) return 'high';
  if (low === null && high === null) return 'unknown';
  return 'normal';
}

export function isOut(flag: Flag): boolean {
  return flag === 'low' || flag === 'high' || flag === 'abnormal';
}

export function outCount(r: Report): number {
  return r.markers.filter((m) => isOut(m.flag)).length;
}

export type Series = {
  key: string;
  name: string;
  unit: string;
  category: Category;
  points: { reportId: string; date: string; value: number | null; valueText: string; flag: Flag; marker: Marker }[];
};

/** Groups markers of one person's reports by test, oldest first. */
export function buildSeries(reports: Report[]): Series[] {
  const map = new Map<string, Series>();
  const sorted = [...reports].sort((a, b) => a.date.localeCompare(b.date));
  for (const r of sorted) {
    for (const m of r.markers) {
      let s = map.get(m.key);
      if (!s) {
        s = { key: m.key, name: m.name, unit: m.unit, category: m.category || 'other', points: [] };
        map.set(m.key, s);
      }
      s.name = m.name;
      if (m.unit) s.unit = m.unit;
      s.points.push({ reportId: r.id, date: r.date, value: m.value, valueText: m.valueText, flag: m.flag, marker: m });
    }
  }
  const order = (c: Category) => CATEGORIES.indexOf(c);
  return [...map.values()].sort((a, b) => order(a.category) - order(b.category) || a.name.localeCompare(b.name));
}

/** Percent change of the latest numeric value vs the previous one, or null. */
export function trendPct(s: Series): number | null {
  const nums = s.points.filter((p) => p.value !== null);
  if (nums.length < 2) return null;
  const a = nums[nums.length - 2].value!;
  const b = nums[nums.length - 1].value!;
  if (a === 0) return null;
  return Math.round(((b - a) / Math.abs(a)) * 100);
}

export function rangeText(m: Marker): string {
  if (m.refText) return m.refText;
  if (m.refLow !== null && m.refHigh !== null) return `${m.refLow}–${m.refHigh}`;
  if (m.refLow !== null) return `> ${m.refLow}`;
  if (m.refHigh !== null) return `< ${m.refHigh}`;
  return '';
}

/** Human text for the latest change, e.g. "▲ 12% since last test". */
export function trendLabel(s: Series, t: T): string {
  const pct = trendPct(s);
  if (pct === null) return '';
  if (pct === 0) return t('tr.same');
  return t('tr.change', { arrow: pct > 0 ? '▲' : '▼', pct: Math.abs(pct) });
}

