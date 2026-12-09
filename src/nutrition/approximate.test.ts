import { describe, expect, it } from "vitest";
import type { FoodEntry } from "../types/nutrition";
import { countApproximate } from "./calculations";

function food(approximate?: boolean): FoodEntry {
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
    approximate,
  };
}

describe("countApproximate", () => {
  it("cuenta solo los marcados como aproximados", () => {
    expect(countApproximate([food(true), food(false), food(), food(true)])).toBe(2);
  });

  it("devuelve 0 sin alimentos", () => {
    expect(countApproximate([])).toBe(0);
  });
});