import type { FoodEntry } from "../types/nutrition";
import { getDB } from "./db";

export async function getFoodsByDate(date: string): Promise<FoodEntry[]> {
  const db = await getDB();
  const entries = await db.getAllFromIndex("foodEntries", "by-date", date);
  return entries.sort((a, b) => a.createdAt - b.createdAt);
}

export async function saveFood(entry: FoodEntry): Promise<void> {
  const db = await getDB();
  await db.put("foodEntries", entry);
}

export async function deleteFood(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("foodEntries", id);
}

export async function getCalorieGoal(): Promise<number | null> {
  const db = await getDB();
  return (await db.get("settings", "calorieGoal")) ?? null;
}

export async function saveCalorieGoal(goal: number): Promise<void> {
  const db = await getDB();
  await db.put("settings", goal, "calorieGoal");
}export async function getAllFoods(): Promise<FoodEntry[]> {
  const db = await getDB();
  return db.getAll("foodEntries");
}