import { useCallback, useEffect, useState } from "react";
import { getCalorieGoal, saveCalorieGoal } from "../storage/foodRepository";

export function useCalorieGoal() {
  const [goal, setGoal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getCalorieGoal().then((value) => {
      if (!cancelled) {
        setGoal(value);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback(async (value: number) => {
    await saveCalorieGoal(value);
    setGoal(value);
  }, []);

  return { goal, loading, update };
}