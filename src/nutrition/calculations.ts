import type { FoodEntry, Macros } from "../types/nutrition";

export function sumMacros(entries: FoodEntry[]): Macros {
  return entries.reduce<Macros>(
    (total, e) => ({
      calories: total.calories + e.calories,
      protein: total.protein + e.protein,
      carbs: total.carbs + e.carbs,
      fat: total.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function remainingCalories(goal: number, consumed: number): number {
  return goal - consumed;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function countApproximate(entries: FoodEntry[]): number {
  return entries.filter((e) => e.approximate === true).length;
}