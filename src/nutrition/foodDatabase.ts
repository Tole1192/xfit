export type FoodItem = {
  id: string;
  name: string;
  aliases: string[];
  calories: number; // por 100 g
  protein: number;
  carbs: number;
  fat: number;
  unitName?: string; // ej. "unidad", "rebanada"
  unitGrams?: number; // peso aproximado de una unidad
};

// Valores aproximados por 100 g. Pueden variar según marca y preparación.
export const FOODS: FoodItem[] = [
  { id: "huevo", name: "Huevo", aliases: ["huevos", "huevo cocido", "huevo frito"], calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5, unitName: "unidad", unitGrams: 50 },
  { id: "arroz", name: "Arroz cocido", aliases: ["arroz"], calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { id: "pollo", name: "Pechuga de pollo cocida", aliases: ["pollo", "pechuga", "pechuga de pollo"], calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: "vienesa", name: "Vienesa", aliases: ["vienesas", "salchicha", "salchichas"], calories: 280, protein: 11, carbs: 3, fat: 25, unitName: "unidad", unitGrams: 45 },
  { id: "pan", name: "Pan (marraqueta/hallulla)", aliases: ["pan", "marraqueta", "hallulla"], calories: 270, protein: 9, carbs: 54, fat: 2, unitName: "unidad", unitGrams: 100 },
  { id: "palta", name: "Palta", aliases: ["aguacate"], calories: 160, protein: 2, carbs: 9, fat: 15, unitName: "unidad", unitGrams: 150 },
  { id: "fideos", name: "Fideos cocidos", aliases: ["fideo", "pasta", "tallarines", "espagueti"], calories: 158, protein: 5.8, carbs: 31, fat: 0.9 },
  { id: "yogur", name: "Yogur natural", aliases: ["yoghurt", "yogurt"], calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3, unitName: "unidad", unitGrams: 125 },
  { id: "leche", name: "Leche entera", aliases: ["leche"], calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, unitName: "taza", unitGrams: 240 },
  { id: "queso", name: "Queso gauda", aliases: ["queso", "queso laminado"], calories: 356, protein: 25, carbs: 2, fat: 28, unitName: "rebanada", unitGrams: 20 },
  { id: "papa", name: "Papa cocida", aliases: ["papas", "patata", "papa hervida"], calories: 87, protein: 1.9, carbs: 20, fat: 0.1, unitName: "unidad", unitGrams: 150 },
  { id: "platano", name: "Plátano", aliases: ["platano", "banana", "banano"], calories: 89, protein: 1.1, carbs: 23, fat: 0.3, unitName: "unidad", unitGrams: 120 },
  { id: "manzana", name: "Manzana", aliases: ["manzanas"], calories: 52, protein: 0.3, carbs: 14, fat: 0.2, unitName: "unidad", unitGrams: 180 },
  { id: "avena", name: "Avena (cruda)", aliases: ["avena"], calories: 389, protein: 17, carbs: 66, fat: 7 },
  { id: "carne", name: "Carne de vacuno cocida", aliases: ["carne", "bistec", "vacuno", "carne molida"], calories: 250, protein: 26, carbs: 0, fat: 15 },
  { id: "atun", name: "Atún en agua", aliases: ["atun", "atún"], calories: 116, protein: 26, carbs: 0, fat: 1 },
  { id: "lentejas", name: "Lentejas cocidas", aliases: ["lenteja"], calories: 116, protein: 9, carbs: 20, fat: 0.4 },
  { id: "aceite", name: "Aceite de oliva", aliases: ["aceite"], calories: 884, protein: 0, carbs: 0, fat: 100, unitName: "cucharada", unitGrams: 13 },
];