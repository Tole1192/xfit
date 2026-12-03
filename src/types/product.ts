export type CatalogProduct = {
  barcode: string;
  name: string;
  brand?: string;
  // Valores por 100 g (o 100 ml en bebidas)
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingGrams?: number;
  source: "openfoodfacts" | "manual";
  updatedAt: number;
};