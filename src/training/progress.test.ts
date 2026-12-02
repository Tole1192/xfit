import { describe, expect, it } from "vitest";
import type { Workout, WorkoutExercise } from "../types/training";
import {
  bestSet,
  compareSets,
  findPreviousBest,
  getProgress,
  isExerciseDone,
  isWorkoutComplete,
} from "./progress";

function exercise(name: string, sets: { reps: number; weight: number; done: boolean }[]): WorkoutExercise {
  return { id: name, name, sets };
}

function workout(id: string, startedAt: number, exercises: WorkoutExercise[]): Workout {
  return {
    id,
    date: "2026-12-01",
    routineId: "r",
    routineName: "Rutina",
    dayName: "Día 1",
    exercises,
    startedAt,
    finished: false,
  };
}

describe("isExerciseDone / isWorkoutComplete", () => {
  it("un ejercicio solo está completo si todas sus series lo están", () => {
    expect(
      isExerciseDone(
        exercise("Press", [
          { reps: 8, weight: 45, done: true },
          { reps: 8, weight: 45, done: false },
        ]),
      ),
    ).toBe(false);
    expect(isExerciseDone(exercise("Press", [{ reps: 8, weight: 45, done: true }]))).toBe(true);
  });

  it("un ejercicio sin series no cuenta como completo", () => {
    expect(isExerciseDone(exercise("Vacío", []))).toBe(false);
  });

  it("el entrenamiento se completa cuando todos los ejercicios lo están", () => {
    const a = exercise("A", [{ reps: 8, weight: 10, done: true }]);
    const b = exercise("B", [{ reps: 8, weight: 10, done: false }]);
    expect(isWorkoutComplete([a, b])).toBe(false);
    expect(isWorkoutComplete([a])).toBe(true);
    expect(isWorkoutComplete([])).toBe(false);
  });
});

describe("getProgress", () => {
  it("calcula contadores y porcentaje", () => {
    const w = workout("1", 1, [
      exercise("A", [
        { reps: 8, weight: 10, done: true },
        { reps: 8, weight: 10, done: true },
      ]),
      exercise("B", [
        { reps: 8, weight: 10, done: true },
        { reps: 8, weight: 10, done: false },
      ]),
    ]);
    expect(getProgress(w)).toEqual({
      exercisesTotal: 2,
      exercisesDone: 1,
      exercisesPending: 1,
      setsTotal: 4,
      setsDone: 3,
      setsPending: 1,
      percent: 75,
    });
  });

  it("no divide por cero sin series", () => {
    expect(getProgress(workout("1", 1, [])).percent).toBe(0);
  });
});

describe("bestSet", () => {
  it("elige el mayor peso y, a igual peso, más repeticiones", () => {
    const best = bestSet(
      exercise("Press", [
        { reps: 10, weight: 40, done: true },
        { reps: 6, weight: 50, done: true },
        { reps: 8, weight: 50, done: true },
        { reps: 12, weight: 60, done: false },
      ]),
    );
    expect(best).toEqual({ reps: 8, weight: 50, done: true });
  });

  it("devuelve null si no hay series completadas", () => {
    expect(bestSet(exercise("Press", [{ reps: 8, weight: 40, done: false }]))).toBeNull();
  });
});

describe("findPreviousBest y compareSets", () => {
  const old = workout("old", 100, [exercise("Press banca", [{ reps: 8, weight: 45, done: true }])]);
  const current = workout("new", 200, [exercise("press banca", [{ reps: 8, weight: 47.5, done: true }])]);

  it("encuentra la mejor serie anterior ignorando mayúsculas", () => {
    expect(findPreviousBest([old, current], current, "Press Banca")).toEqual({ reps: 8, weight: 45, done: true });
  });

  it("devuelve null si no hay entrenamiento anterior", () => {
    expect(findPreviousBest([current], current, "Press banca")).toBeNull();
  });

  it("marca mejora cuando sube el peso", () => {
    const cmp = compareSets({ reps: 8, weight: 47.5, done: true }, { reps: 8, weight: 45, done: true });
    expect(cmp.trend).toBe("up");
    expect(cmp.text).toContain("+2.5 kg");
  });

  it("marca retroceso e igualdad", () => {
    expect(compareSets({ reps: 6, weight: 45, done: true }, { reps: 8, weight: 45, done: true }).trend).toBe("down");
    expect(compareSets({ reps: 8, weight: 45, done: true }, { reps: 8, weight: 45, done: true }).trend).toBe("same");
  });

  it("indica que no hay comparación sin dato previo", () => {
    expect(compareSets({ reps: 8, weight: 45, done: true }, null).trend).toBe("none");
  });
});