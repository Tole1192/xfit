import { useEffect, useState } from "react";
import { getAllWorkouts } from "../storage/workoutRepository";
import type { Workout } from "../types/training";
import { toDateKey } from "../utils/date";

export function useTodayWorkout() {
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getAllWorkouts().then((list) => {
      if (cancelled) return;
      const today = toDateKey();
      setWorkout(list.find((w) => w.date === today) ?? list.find((w) => !w.finished) ?? null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { workout, loading };
}