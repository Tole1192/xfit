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
};