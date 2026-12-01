import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { FoodEntry } from "../types/nutrition";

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
}

let dbPromise: Promise<IDBPDatabase<XFitDB>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<XFitDB>("xfit", 1, {
      upgrade(db) {
        const foods = db.createObjectStore("foodEntries", { keyPath: "id" });
        foods.createIndex("by-date", "date");
        db.createObjectStore("settings");
      },
    });
  }
  return dbPromise;
}