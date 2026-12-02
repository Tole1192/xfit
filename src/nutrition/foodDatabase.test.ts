import { describe, expect, it } from "vitest";
import { FOODS } from "./foodDatabase";
import { normalizeText } from "./foodSearch";

describe("base de alimentos", () => {
  it("no repite ids", () => {
    const ids = FOODS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("tiene valores válidos", () => {
    for (const f of FOODS) {
      for (const n of [f.calories, f.protein, f.carbs, f.fat]) {
        expect(Number.isFinite(n) && n >= 0, `${f.id} tiene un valor inválido`).toBe(true);
      }
      if (f.unitGrams !== undefined) {
        expect(f.unitGrams > 0 && !!f.unitName, `${f.id}: porción mal definida`).toBe(true);
      }
    }
  });

  it("las calorías son coherentes con los macros (4P + 4C + 9G)", () => {
    for (const f of FOODS) {
      const estimated = f.protein * 4 + f.carbs * 4 + f.fat * 9;
      const tolerance = Math.max(30, f.calories * 0.2);
      expect(Math.abs(estimated - f.calories), `${f.id}: ${f.calories} kcal vs ${estimated.toFixed(0)} estimadas`).toBeLessThanOrEqual(
        tolerance,
      );
    }
  });

  it("ningún nombre o alias se repite entre alimentos distintos", () => {
    const owner = new Map<string, string>();
    for (const f of FOODS) {
      const names = new Set([f.name, ...f.aliases].map(normalizeText));
      for (const n of names) {
        const other = owner.get(n);
        expect(other === undefined, `"${n}" está en "${other}" y en "${f.id}"`).toBe(true);
        owner.set(n, f.id);
      }
    }
  });
});