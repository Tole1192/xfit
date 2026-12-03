import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { FoodEntry } from "../types/nutrition";
import type { CatalogProduct } from "../types/product";
import type { Routine, Workout } from "../types/training";

interface XFitDB extends DBSchema {
  foodEntries: {
    key: string;
    value: FoodEntry;
    indexes: { "by-date": string };
  };
  settings: {
    key: string;
    value: number;
  };
  routines: {
    key: string;
    value: Routine;
  };
  workouts: {
    key: string;
    value: Workout;
    indexes: { "by-date": string };
  };
  products: {
    key: string;
    value: CatalogProduct;
  };
}

let dbPromise: Promise<IDBPDatabase<XFitDB>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<XFitDB>("xfit", 3, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const foods = db.createObjectStore("foodEntries", { keyPath: "id" });
          foods.createIndex("by-date", "date");
          db.createObjectStore("settings");
        }
        if (oldVersion < 2) {
          db.createObjectStore("routines", { keyPath: "id" });
          const workouts = db.createObjectStore("workouts", { keyPath: "id" });
          workouts.createIndex("by-date", "date");
        }
        if (oldVersion < 3) {
          db.createObjectStore("products", { keyPath: "barcode" });
        }
      },
      // Otra pestaña necesita actualizar la base: cerramos esta conexión
      blocking() {
        dbPromise = null;
        window.location.reload();
      },
      // El navegador cerró la conexión inesperadamente: se reabrirá en el próximo uso
      terminated() {
        dbPromise = null;
      },
    });
  }
  return dbPromise;
}