import { describe, expect, it } from "vitest";
import { detectMeal, parseMealText } from "./textParser";

describe("parseMealText", () => {
  it("interpreta la frase de ejemplo", () => {
    const items = parseMealText("Comí 2 huevos, arroz y una vienesa");
    expect(items.map((i) => i.food?.id)).toEqual(["huevo", "arroz", "vienesa"]);
    expect(items.map((i) => i.grams)).toEqual([100, 100, 45]);
    expect(items.map((i) => i.assumed)).toEqual([false, true, false]);
  });

  it("entiende gramos explícitos", () => {
    const [item] = parseMealText("200 g de pollo");
    expect(item.food?.id).toBe("pollo");
    expect(item.grams).toBe(200);
    expect(item.assumed).toBe(false);
  });

  it("entiende medio y plurales", () => {
    expect(parseMealText("media palta")[0].grams).toBe(75);
    expect(parseMealText("3 plátanos")[0].grams).toBe(360);
  });

  it("marca como no encontrado lo desconocido", () => {
    const [item] = parseMealText("sushi");
    expect(item.food).toBeNull();
    expect(item.grams).toBe(0);
  });

  it("devuelve vacío con texto vacío", () => {
    expect(parseMealText("   ")).toEqual([]);
  });
});

describe("detectMeal", () => {
  it("detecta la comida mencionada", () => {
    expect(detectMeal("Desayuné 2 huevos")).toBe("desayuno");
    expect(detectMeal("Cené arroz")).toBe("cena");
    expect(detectMeal("2 huevos")).toBeNull();
  });
});