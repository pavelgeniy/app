import type { Flag } from './types';

export const colors = {
  bg: '#F5F7FB',
  card: '#FFFFFF',
  ink: '#121A2B',
  muted: '#4A5568',
  line: '#E6EAF2',
  border: '#D3DAE6',
  accent: '#2346C9',
  accentSoft: '#E3E9FB',
  accentInk: '#1A2F86',
  good: '#11704A',
  goodSoft: '#E1F3EA',
  warn: '#A14A06',
  warnSoft: '#FDF0E1',
  bad: '#B42318',
  badSoft: '#FDE8E6',
  white: '#FFFFFF',
} as const;

export const flagColors: Record<Flag, { fg: string; bg: string }> = {
  normal: { fg: colors.good, bg: colors.goodSoft },
  low: { fg: colors.warn, bg: colors.warnSoft },
  high: { fg: colors.warn, bg: colors.warnSoft },
  abnormal: { fg: colors.bad, bg: colors.badSoft },
  unknown: { fg: colors.muted, bg: colors.line },
};

export const radius = { card: 20, button: 16, pill: 12 } as const;
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24 } as const;
