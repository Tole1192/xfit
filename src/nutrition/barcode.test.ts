import { describe, expect, it } from "vitest";
import { isValidBarcode, macrosForProduct, normalizeBarcode, parseOffResponse } from "./barcode";

describe("isValidBarcode", () => {
  it("acepta códigos EAN-13 válidos", () => {
    expect(isValidBarcode("3017624010701")).toBe(true);
    expect(isValidBarcode("5449000000996")).toBe(true);
  });

  it("rechaza dígito verificador incorrecto, letras y largos raros", () => {
    expect(isValidBarcode("5449000000995")).toBe(false);
    expect(isValidBarcode("54490000009a6")).toBe(false);
    expect(isValidBarcode("12345")).toBe(false);
    expect(isValidBarcode("")).toBe(false);
  });
});

describe("normalizeBarcode", () => {
  it("quita espacios y guiones", () => {
    expect(normalizeBarcode(" 3017 624-010701 ")).toBe("3017624010701");
  });
});

describe("parseOffResponse", () => {
  it("lee un producto completo", () => {
    const result = parseOffResponse({
      status: 1,
      product: {
        product_name: " Galletas ",
        brands: "Marca A, Marca B",
        serving_quantity: "30",
        nutriments: {
          "energy-kcal_100g": 480,
          proteins_100g: "6,5",
          carbohydrates_100g: 70,
          fat_100g: 20,
        },
      },
    });
    expect(result).toEqual({
      name: "Galletas",
      brand: "Marca A",
      servingGrams: 30,
      nutrition: { calories: 480, protein: 6.5, carbs: 70, fat: 20 },
      missingMacros: false,
    });
  });

  it("convierte kJ a kcal si faltan las kcal", () => {
    const result = parseOffResponse({ status: 1, product: { nutriments: { energy_100g: 1000 } } });
    expect(result?.nutrition?.calories).toBe(239);
  });

  it("marca macros faltantes y usa 0", () => {
    const result = parseOffResponse({ status: 1, product: { nutriments: { "energy-kcal_100g": 100 } } });
    expect(result?.nutrition).toEqual({ calories: 100, protein: 0, carbs: 0, fat: 0 });
    expect(result?.missingMacros).toBe(true);
  });

  it("devuelve nutrition null sin calorías", () => {
    const result = parseOffResponse({ status: 1, product: { product_name: "Algo", nutriments: {} } });
    expect(result?.nutrition).toBeNull();
    expect(result?.name).toBe("Algo");
  });

  it("devuelve null si no existe el producto o la respuesta es rara", () => {
    expect(parseOffResponse({ status: 0 })).toBeNull();
    expect(parseOffResponse(null)).toBeNull();
    expect(parseOffResponse("hola")).toBeNull();
  });
});

describe("macrosForProduct", () => {
  it("escala por gramos", () => {
    expect(macrosForProduct({ calories: 480, protein: 6.5, carbs: 70, fat: 20 }, 30)).toEqual({
      calories: 144,
      protein: 2,
      carbs: 21,
      fat: 6,
    });
  });
});