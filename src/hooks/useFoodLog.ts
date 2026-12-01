import { useCallback, useEffect, useState } from "react";
import type { FoodEntry } from "../types/nutrition";
import { deleteFood, getFoodsByDate, saveFood } from "../storage/foodRepository";

export function useFoodLog(date: string) {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getFoodsByDate(date).then((data) => {
      if (!cancelled) {
        setEntries(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const reload = useCallback(async () => {
    setEntries(await getFoodsByDate(date));
  }, [date]);

  const save = useCallback(
    async (entry: FoodEntry) => {
      await saveFood(entry);
      await reload();
    },
    [reload],
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteFood(id);
      await reload();
    },
    [reload],
  );

  return { entries, loading, save, remove };
}