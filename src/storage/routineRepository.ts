import type { Routine } from "../types/training";
import { getDB } from "./db";

export async function getRoutines(): Promise<Routine[]> {
  const db = await getDB();
  const all = await db.getAll("routines");
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function saveRoutine(routine: Routine): Promise<void> {
  const db = await getDB();
  await db.put("routines", routine);
}

export async function deleteRoutine(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("routines", id);
}