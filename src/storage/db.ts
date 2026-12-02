import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { FoodEntry } from "../types/nutrition";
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
}

let dbPromise: Promise<IDBPDatabase<XFitDB>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<XFitDB>("xfit", 2, {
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
      },
    });
  }
  return dbPromise;
}