import type { Workout } from "../types/training";
import { getDB } from "./db";

// Ordenados del más reciente al más antiguo
export async function getAllWorkouts(): Promise<Workout[]> {
  const db = await getDB();
  const all = await db.getAll("workouts");
  return all.sort((a, b) => b.startedAt - a.startedAt);
}

export async function saveWorkout(workout: Workout): Promise<void> {
  const db = await getDB();
  await db.put("workouts", workout);
}

export async function deleteWorkout(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("workouts", id);
}