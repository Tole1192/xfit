import { getProduct, saveProduct } from "../storage/productRepository";
import type { CatalogProduct } from "../types/product";
import { parseOffResponse, toCatalogProduct } from "./barcode";

export type LookupResult =
  | { kind: "local"; product: CatalogProduct }
  | { kind: "online"; product: CatalogProduct; missingMacros: boolean }
  | { kind: "partial"; name: string; brand?: string }
  | { kind: "not-found" }
  | { kind: "error"; message: string };

const FIELDS = "code,product_name,brands,nutriments,serving_quantity";

export async function lookupBarcode(barcode: string): Promise<LookupResult> {
  const local = await getProduct(barcode);
  if (local) return { kind: "local", product: local };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let res: Response;
    try {
      res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json?fields=${FIELDS}`, {
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (res.status === 404) return { kind: "not-found" };
    if (!res.ok) {
      return { kind: "error", message: `Open Food Facts respondió con el error ${res.status}. Intenta más tarde.` };
    }

    const parsed = parseOffResponse(await res.json());
    if (!parsed) return { kind: "not-found" };
    if (!parsed.nutrition) return { kind: "partial", name: parsed.name, brand: parsed.brand };

    const product = toCatalogProduct(
      barcode,
      { name: parsed.name, brand: parsed.brand, servingGrams: parsed.servingGrams, nutrition: parsed.nutrition },
      "openfoodfacts",
    );
    await saveProduct(product).catch(() => {});
    return { kind: "online", product, missingMacros: parsed.missingMacros };
  } catch {
    return { kind: "error", message: "No se pudo consultar Open Food Facts. Revisa tu conexión." };
  }
}