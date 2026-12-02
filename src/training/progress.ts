import { round1 } from "../nutrition/calculations";
import type { Routine, RoutineDay, Workout, WorkoutExercise, WorkoutSet } from "../types/training";

export function isExerciseDone(ex: WorkoutExercise): boolean {
  return ex.sets.length > 0 && ex.sets.every((s) => s.done);
}

export function isWorkoutComplete(exercises: WorkoutExercise[]): boolean {
  return exercises.length > 0 && exercises.every(isExerciseDone);
}

export function getProgress(workout: Workout) {
  const exercisesTotal = workout.exercises.length;
  const exercisesDone = workout.exercises.filter(isExerciseDone).length;
  const setsTotal = workout.exercises.reduce((n, e) => n + e.sets.length, 0);
  const setsDone = workout.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  return {
    exercisesTotal,
    exercisesDone,
    exercisesPending: exercisesTotal - exercisesDone,
    setsTotal,
    setsDone,
    setsPending: setsTotal - setsDone,
    percent: setsTotal > 0 ? Math.round((setsDone / setsTotal) * 100) : 0,
  };
}

export function createWorkout(routine: Routine, day: RoutineDay, date: string): Workout {
  return {
    id: crypto.randomUUID(),
    date,
    routineId: routine.id,
    routineName: routine.name,
    dayName: day.name,
    startedAt: Date.now(),
    finished: false,
    exercises: day.exercises.map((e) => ({
      id: crypto.randomUUID(),
      name: e.name,
      notes: e.notes,
      sets: Array.from({ length: e.sets }, () => ({ reps: e.reps, weight: e.weight, done: false })),
    })),
  };
}

// Actualiza los ejercicios de un entrenamiento y recalcula si quedó finalizado
export function withExercises(workout: Workout, exercises: WorkoutExercise[]): Workout {
  const complete = isWorkoutComplete(exercises);
  return {
    ...workout,
    exercises,
    finished: complete,
    finishedAt: complete ? (workout.finishedAt ?? Date.now()) : undefined,
  };
}

// Mejor serie completada: mayor peso y, a igual peso, más repeticiones
export function bestSet(ex: WorkoutExercise): WorkoutSet | null {
  const done = ex.sets.filter((s) => s.done);
  if (done.length === 0) return null;
  return done.reduce((best, s) =>
    s.weight > best.weight || (s.weight === best.weight && s.reps > best.reps) ? s : best,
  );
}

export function formatSet(s: WorkoutSet): string {
  return `${s.weight > 0 ? `${s.weight} kg` : "peso corporal"} × ${s.reps}`;
}

function normalize(name: string): string {
  return name.trim().toLowerCase();
}

// Mejor serie de la última vez anterior en que se hizo este ejercicio
export function findPreviousBest(all: Workout[], current: Workout, name: string): WorkoutSet | null {
  const previous = all
    .filter((w) => w.id !== current.id && w.startedAt < current.startedAt)
    .sort((a, b) => b.startedAt - a.startedAt);

  for (const w of previous) {
    const ex = w.exercises.find((e) => normalize(e.name) === normalize(name));
    if (!ex) continue;
    const best = bestSet(ex);
    if (best) return best;
  }
  return null;
}

export type Comparison = { text: string; trend: "up" | "down" | "same" | "none" };

export function compareSets(current: WorkoutSet, previous: WorkoutSet | null): Comparison {
  if (!previous) return { text: "Sin entrenamiento anterior para comparar", trend: "none" };

  const dw = round1(current.weight - previous.weight);
  const dr = current.reps - previous.reps;

  if (dw === 0 && dr === 0) {
    return { text: `Igual que la vez anterior (${formatSet(previous)})`, trend: "same" };
  }

  const parts: string[] = [];
  if (dw !== 0) parts.push(`${dw > 0 ? "+" : ""}${dw} kg`);
  if (dr !== 0) parts.push(`${dr > 0 ? "+" : ""}${dr} reps`);
  const better = dw > 0 || (dw === 0 && dr > 0);

  return { text: `${parts.join(", ")} vs anterior (${formatSet(previous)})`, trend: better ? "up" : "down" };
}