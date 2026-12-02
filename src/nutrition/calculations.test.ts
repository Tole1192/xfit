import { describe, expect, it } from "vitest";
import type { FoodEntry } from "../types/nutrition";
import { remainingCalories, round1, sumMacros } from "./calculations";

function food(partial: Partial<FoodEntry>): FoodEntry {
  return {
    id: "x",
    date: "2026-12-01",
    meal: "almuerzo",
    name: "Prueba",
    quantity: 1,
    unit: "g",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    createdAt: 0,
    ...partial,
  };
}

describe("sumMacros", () => {
  it("devuelve ceros sin alimentos", () => {
    expect(sumMacros([])).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  });

  it("suma calorías y macros", () => {
    const total = sumMacros([
      food({ calories: 200, protein: 10, carbs: 30, fat: 5 }),
      food({ calories: 100, protein: 5, carbs: 10, fat: 2 }),
    ]);
    expect(total).toEqual({ calories: 300, protein: 15, carbs: 40, fat: 7 });
  });
});

describe("remainingCalories", () => {
  it("calcula las restantes", () => {
    expect(remainingCalories(2000, 500)).toBe(1500);
  });

  it("es negativo si se supera el objetivo", () => {
    expect(remainingCalories(2000, 2300)).toBe(-300);
  });
});

describe("round1", () => {
  it("redondea a un decimal", () => {
    expect(round1(1.26)).toBe(1.3);
    expect(round1(2)).toBe(2);
  });
});