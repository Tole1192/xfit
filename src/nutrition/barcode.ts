import type { FoodEntry, Macros } from "../types/nutrition";
import type { CatalogProduct } from "../types/product";
import { round1 } from "./calculations";

export function normalizeBarcode(input: string): string {
  return input.replace(/[\s-]/g, "");
}

// Valida longitud (8, 12, 13 o 14) y dígito verificador GS1
export function isValidBarcode(code: string): boolean {
  if (!/^\d+$/.test(code)) return false;
  if (![8, 12, 13, 14].includes(code.length)) return false;
  const digits = code.split("").map(Number);
  const check = digits.pop()!;
  let sum = 0;
  digits.reverse().forEach((d, i) => {
    sum += d * (i % 2 === 0 ? 3 : 1);
  });
  return (10 - (sum % 10)) % 10 === check;
}

export type OffProduct = {
  name: string;
  brand?: string;
  servingGrams?: number;
  nutrition: Macros | null; // null si el producto no tiene calorías
  missingMacros: boolean; // true si faltaban proteínas, carbohidratos o grasas
};

function numberOrNull(value: unknown): number | null {
  if (typeof value === "string") {
    if (value.trim() === "") return null;
    value = Number(value.replace(",", "."));
  }
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

// Interpreta la respuesta de la API v2 de Open Food Facts
export function parseOffResponse(data: unknown): OffProduct | null {
  if (typeof data !== "object" || data === null) return null;
  const d = data as { status?: unknown; product?: unknown };
  if (d.status !== 1 || typeof d.product !== "object" || d.product === null) return null;

  const p = d.product as Record<string, unknown>;
  const n = (typeof p.nutriments === "object" && p.nutriments !== null ? p.nutriments : {}) as Record<string, unknown>;

  const name = typeof p.product_name === "string" ? p.product_name.trim() : "";
  const brand = typeof p.brands === "string" ? p.brands.split(",")[0].trim() : "";
  const serving = numberOrNull(p.serving_quantity);

  let calories = numberOrNull(n["energy-kcal_100g"]);
  if (calories === null) {
    const kj = numberOrNull(n["energy_100g"]);
    if (kj !== null) calories = Math.round(kj / 4.184);
  }
  const protein = numberOrNull(n["proteins_100g"]);
  const carbs = numberOrNull(n["carbohydrates_100g"]);
  const fat = numberOrNull(n["fat_100g"]);

  return {
    name: name || "Producto sin nombre",
    brand: brand || undefined,
    servingGrams: serving !== null && serving > 0 ? serving : undefined,
    nutrition:
      calories === null ? null : { calories, protein: protein ?? 0, carbs: carbs ?? 0, fat: fat ?? 0 },
    missingMacros: protein === null || carbs === null || fat === null,
  };
}

export function toCatalogProduct(
  barcode: string,
  info: { name: string; brand?: string; servingGrams?: number; nutrition: Macros },
  source: CatalogProduct["source"],
): CatalogProduct {
  return {
    barcode,
    name: info.name,
    brand: info.brand,
    servingGrams: info.servingGrams,
    ...info.nutrition,
    source,
    updatedAt: Date.now(),
  };
}

export function macrosForProduct(product: Macros, grams: number): Macros {
  const k = grams / 100;
  return {
    calories: round1(product.calories * k),
    protein: round1(product.protein * k),
    carbs: round1(product.carbs * k),
    fat: round1(product.fat * k),
  };
}

export function createEntry(fields: Omit<FoodEntry, "id" | "createdAt">): FoodEntry {
  return { ...fields, id: crypto.randomUUID(), createdAt: Date.now() };
}