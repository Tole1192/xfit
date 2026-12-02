import type { MealType } from "../types/nutrition";
import type { FoodItem } from "./foodDatabase";
import { normalizeText, searchFoods } from "./foodSearch";

export type ParsedItem = {
  raw: string; // texto del alimento tal como se interpretó
  food: FoodItem | null;
  grams: number; // 0 si no se encontró el alimento
  assumed: boolean; // true si la cantidad es una suposición
};

const NUMBER_WORDS = new Map<string, number>([
  ["un", 1],
  ["uno", 1],
  ["una", 1],
  ["dos", 2],
  ["tres", 3],
  ["cuatro", 4],
  ["cinco", 5],
  ["seis", 6],
  ["siete", 7],
  ["ocho", 8],
  ["nueve", 9],
  ["diez", 10],
  ["medio", 0.5],
  ["media", 0.5],
]);

const LEAD = /^(hoy\s+)?(me\s+)?(he\s+)?(comi|comido|desayune|desayuno|almorce|almuerzo|cene|cena|tome|bebi|merende)\b[:\s]*/;
const UNIT_WORDS = /^(unidades|unidad|rebanadas|rebanada|tazas|taza|cucharadas|cucharada|porciones|porcion|vasos|vaso)\b\s*/;
const SEPARATORS = /,|;|\n|\+|\s+y\s+|\s+con\s+|\s+e\s+/;

function toNumber(text: string): number {
  return Number(text.replace(",", "."));
}

function findFood(name: string): FoodItem | null {
  const candidates = [name, name.replace(/es$/, ""), name.replace(/s$/, "")];
  for (const c of candidates) {
    const found = searchFoods(c, 1);
    if (found.length > 0) return found[0];
  }
  return null;
}

function parseSegment(segment: string): ParsedItem | null {
  let s = segment.replace(/[.!?]+$/, "").trim();
  if (!s) return null;

  let explicitGrams: number | null = null;
  let count = 1;
  let hasQuantity = false;

  const gramsMatch = s.match(/^(\d+(?:[.,]\d+)?)\s*(?:g|gr|grs|gramos?)\b\s*(?:de\s+)?(.*)$/);
  if (gramsMatch) {
    explicitGrams = toNumber(gramsMatch[1]);
    s = gramsMatch[2];
    hasQuantity = true;
  } else {
    const numberMatch = s.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
    if (numberMatch) {
      count = toNumber(numberMatch[1]);
      s = numberMatch[2];
      hasQuantity = true;
    } else {
      const wordMatch = s.match(/^([a-z]+)\s+(.*)$/);
      if (wordMatch && NUMBER_WORDS.has(wordMatch[1])) {
        count = NUMBER_WORDS.get(wordMatch[1])!;
        s = wordMatch[2];
        hasQuantity = true;
      }
    }
    s = s.replace(UNIT_WORDS, "").replace(/^de\s+/, "").trim();
  }

  if (!s) return null;

  const food = findFood(s);
  if (!food) return { raw: s, food: null, grams: 0, assumed: true };

  if (explicitGrams !== null) {
    return { raw: s, food, grams: explicitGrams, assumed: false };
  }

  const unitGrams = food.unitGrams ?? 100;
  return {
    raw: s,
    food,
    grams: Math.round(count * unitGrams * 10) / 10,
    assumed: !hasQuantity || !food.unitGrams,
  };
}

export function parseMealText(text: string): ParsedItem[] {
  const normalized = normalizeText(text).replace(LEAD, "");
  return normalized
    .split(SEPARATORS)
    .map(parseSegment)
    .filter((item): item is ParsedItem => item !== null);
}

export function detectMeal(text: string): MealType | null {
  const t = normalizeText(text);
  if (/desayun/.test(t)) return "desayuno";
  if (/almorc|almuerz/.test(t)) return "almuerzo";
  if (/\bcen(e|a|ado)\b/.test(t)) return "cena";
  if (/snack|merienda|colacion|\bonce\b/.test(t)) return "snack";
  return null;
}