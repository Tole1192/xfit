import type { CatalogProduct } from "../types/product";
import { getDB } from "./db";

export async function getProduct(barcode: string): Promise<CatalogProduct | undefined> {
  const db = await getDB();
  return db.get("products", barcode);
}

export async function saveProduct(product: CatalogProduct): Promise<void> {
  const db = await getDB();
  await db.put("products", product);
}