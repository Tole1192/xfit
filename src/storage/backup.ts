import { getDB } from "./db";
import type { FoodEntry } from "../types/nutrition";
import type { CatalogProduct } from "../types/product";
import type { Routine, Workout } from "../types/training";

export type BackupFile = {
  app: "xfit";
  version: 1;
  exportedAt: number;
  foodEntries: FoodEntry[];
  routines: Routine[];
  workouts: Workout[];
  products: CatalogProduct[];
  calorieGoal: number | null;
};

export async function exportData(): Promise<BackupFile> {
  const db = await getDB();
  return {
    app: "xfit",
    version: 1,
    exportedAt: Date.now(),
    foodEntries: await db.getAll("foodEntries"),
    routines: await db.getAll("routines"),
    workouts: await db.getAll("workouts"),
    products: await db.getAll("products"),
    calorieGoal: (await db.get("settings", "calorieGoal")) ?? null,
  };
}

export function parseBackup(text: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es un JSON válido.");
  }
  const b = data as Partial<BackupFile>;
  if (
    !b ||
    b.app !== "xfit" ||
    b.version !== 1 ||
    !Array.isArray(b.foodEntries) ||
    !Array.isArray(b.routines) ||
    !Array.isArray(b.workouts)
  ) {
    throw new Error("El archivo no es un respaldo de XFit válido.");
  }
  return {
    app: "xfit",
    version: 1,
    exportedAt: typeof b.exportedAt === "number" ? b.exportedAt : Date.now(),
    foodEntries: b.foodEntries,
    routines: b.routines,
    workouts: b.workouts,
    products: Array.isArray(b.products) ? b.products : [],
    calorieGoal: typeof b.calorieGoal === "number" ? b.calorieGoal : null,
  };
}

// Reemplaza todos los datos actuales por los del respaldo, en una sola transacción
export async function importData(backup: BackupFile): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(["foodEntries", "routines", "workouts", "products", "settings"], "readwrite");

  await Promise.all([
    tx.objectStore("foodEntries").clear(),
    tx.objectStore("routines").clear(),
    tx.objectStore("workouts").clear(),
    tx.objectStore("products").clear(),
    tx.objectStore("settings").clear(),
  ]);

  for (const f of backup.foodEntries) tx.objectStore("foodEntries").put(f);
  for (const r of backup.routines) tx.objectStore("routines").put(r);
  for (const w of backup.workouts) tx.objectStore("workouts").put(w);
  for (const p of backup.products) tx.objectStore("products").put(p);
  if (backup.calorieGoal !== null) tx.objectStore("settings").put(backup.calorieGoal, "calorieGoal");

  await tx.done;
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}

export async function isPersistent(): Promise<boolean> {
  if (!navigator.storage?.persisted) return false;
  return navigator.storage.persisted();
}