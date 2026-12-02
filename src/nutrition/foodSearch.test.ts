import { describe, expect, it } from "vitest";
import { FOODS } from "./foodDatabase";
import { macrosForGrams, normalizeText, searchFoods } from "./foodSearch.ts";

describe("normalizeText", () => {
  it("quita tildes y mayúsculas", () => {
    expect(normalizeText("  Atún ")).toBe("atun");
  });
});

describe("searchFoods", () => {
  it("devuelve vacío con menos de 2 letras", () => {
    expect(searchFoods("a")).toEqual([]);
  });

  it("encuentra por alias e ignora tildes", () => {
    expect(searchFoods("atún")[0].id).toBe("atun");
    expect(searchFoods("aguacate")[0].id).toBe("palta");
  });

  it("prioriza coincidencias exactas", () => {
    expect(searchFoods("huevo")[0].id).toBe("huevo");
  });
});

describe("macrosForGrams", () => {
  it("escala los valores por 100 g", () => {
    const arroz = FOODS.find((f) => f.id === "arroz")!;
    expect(macrosForGrams(arroz, 200)).toEqual({ calories: 260, protein: 5.4, carbs: 56, fat: 0.6 });
  });
});