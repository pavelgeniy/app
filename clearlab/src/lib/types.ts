/** How a value compares with the reference range printed on the lab report. */
export type Flag = 'normal' | 'low' | 'high' | 'abnormal' | 'unknown';

export type Marker = {
  /** Normalized key used to group the same test across reports, e.g. "ldl cholesterol". */
  key: string;
  name: string;
  /** Numeric value when there is one; null for results like "Negative". */
  value: number | null;
  valueText: string;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  refText: string;
  flag: Flag;
  category: Category;
  /** Plain-language explanation (from AI scan); empty for manual entries. */
  explanation: string;
};

export type Report = {
  id: string;
  personId: string;
  /** ISO date the sample was collected (or the report date). */
  date: string;
  labName: string;
  source: 'scan' | 'manual';
  summary: string;
  questions: string[];
  /** AI saw values far enough outside the range that the user should contact a doctor soon. */
  seeDoctorSoon: boolean;
  markers: Marker[];
  /** Language the explanations were written in. */
  language: string;
  createdAt: string;
};

export type Person = {
  id: string;
  name: string;
  sex: 'female' | 'male' | 'unspecified';
  birthYear: number | null;
};

export const CATEGORIES = [
  'blood_count',
  'metabolic',
  'diabetes',
  'lipids',
  'liver',
  'kidney',
  'thyroid',
  'hormones',
  'vitamins_minerals',
  'iron',
  'inflammation',
  'urine',
  'other',
] as const;

export type Category = (typeof CATEGORIES)[number];
