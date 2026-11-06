import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import type { FoodItem } from './types';

const API_URL = process.env.EXPO_PUBLIC_FOOD_API_URL ?? '';
const APP_TOKEN = process.env.EXPO_PUBLIC_APP_TOKEN ?? '';

export type FoodEstimate = { mealName: string; note: string; items: FoodItem[] };

export class FoodApiError extends Error {}

/** Shrinks the photo, sends it to our Worker, and returns the AI estimate. */
export async function estimateMeal(photoUri: string): Promise<FoodEstimate> {
  if (!API_URL) throw new FoodApiError('Food recognition is not configured yet (EXPO_PUBLIC_FOOD_API_URL).');

  const context = ImageManipulator.manipulate(photoUri).resize({ width: 1024 });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
  if (!saved.base64) throw new FoodApiError('Could not read the photo.');

  const res = await fetch(`${API_URL.replace(/\/$/, '')}/food`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-app-token': APP_TOKEN },
    body: JSON.stringify({ image_base64: saved.base64 }),
  });
  if (res.status === 422) throw new FoodApiError("We couldn't recognize food in this photo.");
  if (!res.ok) throw new FoodApiError('Something went wrong. Please try again.');

  const data = (await res.json()) as {
    meal_name: string;
    note: string;
    items: { name: string; portion: string; protein_g: number; kcal: number }[];
  };
  return {
    mealName: data.meal_name,
    note: data.note,
    items: data.items.map((i) => ({ name: i.name, portion: i.portion, proteinG: i.protein_g, kcal: i.kcal })),
  };
}
