import { useCallback, useEffect, useState } from "react";
import type { Routine } from "../types/training";
import { deleteRoutine, getRoutines, saveRoutine } from "../storage/routineRepository";

export function useRoutines() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getRoutines().then((data) => {
      if (!cancelled) {
        setRoutines(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const reload = useCallback(async () => {
    setRoutines(await getRoutines());
  }, []);

  const save = useCallback(
    async (routine: Routine) => {
      await saveRoutine(routine);
      await reload();
    },
    [reload],
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteRoutine(id);
      await reload();
    },
    [reload],
  );

  return { routines, loading, save, remove };
}