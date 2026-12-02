import type { Macros } from "../types/nutrition";
import { FOODS, type FoodItem } from "./foodDatabase";
import { round1 } from "./calculations";

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function searchFoods(query: string, limit = 6): FoodItem[] {
  const q = normalizeText(query);
  if (q.length < 2) return [];

  const scored: { food: FoodItem; score: number }[] = [];
  for (const food of FOODS) {
    const names = [food.name, ...food.aliases].map(normalizeText);
    let score = 0;
    if (names.some((n) => n === q)) score = 3;
    else if (names.some((n) => n.startsWith(q))) score = 2;
    else if (names.some((n) => n.includes(q))) score = 1;
    if (score > 0) scored.push({ food, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.food);
}

export function macrosForGrams(food: FoodItem, grams: number): Macros {
  const k = grams / 100;
  return {
    calories: round1(food.calories * k),
    protein: round1(food.protein * k),
    carbs: round1(food.carbs * k),
    fat: round1(food.fat * k),
  };
}