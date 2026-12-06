export type Medication =
  | 'Ozempic'
  | 'Wegovy'
  | 'Mounjaro'
  | 'Zepbound'
  | 'Compounded semaglutide'
  | 'Compounded tirzepatide'
  | 'Other';

export const MEDICATIONS: Medication[] = [
  'Zepbound',
  'Mounjaro',
  'Wegovy',
  'Ozempic',
  'Compounded tirzepatide',
  'Compounded semaglutide',
  'Other',
];

export type Frequency = 'weekly' | 'daily';

export type InjectionSite =
  | 'Stomach, left'
  | 'Stomach, right'
  | 'Thigh, left'
  | 'Thigh, right'
  | 'Upper arm, left'
  | 'Upper arm, right';

export const SITES: InjectionSite[] = [
  'Stomach, left',
  'Stomach, right',
  'Thigh, left',
  'Thigh, right',
  'Upper arm, left',
  'Upper arm, right',
];

export type Concern = 'Nausea' | 'Losing muscle' | 'Forgetting shots' | 'Hitting a plateau' | 'Eating enough';
export const CONCERNS: Concern[] = ['Nausea', 'Losing muscle', 'Forgetting shots', 'Hitting a plateau', 'Eating enough'];

export type Profile = {
  name: string;
  medication: Medication;
  doseMg: number;
  frequency: Frequency;
  /** 1 = Sunday ... 7 = Saturday (same as expo-notifications). */
  shotWeekday: number;
  startWeightLb: number;
  goalWeightLb: number;
  heightIn: number;
  concerns: Concern[];
  proteinGoalG: number;
  waterGoalOz: number;
  remindersOn: boolean;
  startedAt: string;
};

export type ShotEntry = { id: string; at: string; medication: Medication; doseMg: number; site: InjectionSite; note: string };
export type WeightEntry = { id: string; at: string; lb: number };
export type FoodItem = { name: string; portion: string; proteinG: number; kcal: number };
export type MealEntry = { id: string; at: string; name: string; items: FoodItem[]; proteinG: number; kcal: number };
export type WaterEntry = { id: string; at: string; oz: number };
/** Severity 0 = none, 1 = mild, 2 = moderate, 3 = severe. */
export type Severity = 0 | 1 | 2 | 3;
export type FeelingEntry = {
  id: string;
  at: string;
  nausea: Severity;
  constipation: Severity;
  fatigue: Severity;
  appetite: 'Low' | 'Normal' | 'High';
  note: string;
};
