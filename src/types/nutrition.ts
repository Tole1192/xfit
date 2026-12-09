export type MealType = "desayuno" | "almuerzo" | "cena" | "snack";

export type Macros = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type FoodEntry = Macros & {
  id: string;
  date: string; // formato YYYY-MM-DD
  meal: MealType;
  name: string;
  quantity: number;
  unit: string;
  createdAt: number;
  // true si los valores son una estimación (base general, texto, Open Food Facts).
  // Los registros anteriores no tienen esta marca y se consideran ingresados a mano.
  approximate?: boolean;
};