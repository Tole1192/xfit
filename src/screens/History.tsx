import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllFoods } from "../storage/foodRepository";
import { round1, sumMacros } from "../nutrition/calculations";
import type { FoodEntry } from "../types/nutrition";
import { formatDateLabel } from "../utils/date";

export default function History() {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getAllFoods().then((data) => {
      if (!cancelled) {
        setEntries(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Agrupar por fecha, de la más reciente a la más antigua
  const byDate = new Map<string, FoodEntry[]>();
  for (const e of entries) {
    byDate.set(e.date, [...(byDate.get(e.date) ?? []), e]);
  }
  const days = [...byDate.keys()].sort().reverse();

  return (
    <>
      <h1 className="screen-title">Historial</h1>
      <p className="screen-subtitle">Comidas registradas por día.</p>

      {loading ? (
        <p className="muted">Cargando…</p>
      ) : days.length === 0 ? (
        <section className="card">
          <p className="muted">Aún no hay comidas registradas.</p>
        </section>
      ) : (
        days.map((day) => {
          const items = byDate.get(day)!;
          const totals = sumMacros(items);
          return (
            <section className="card meal-group" key={day}>
              <div className="day-header">
                <h3>{formatDateLabel(day)}</h3>
                <Link to={`/nutricion?fecha=${day}`} className="btn btn-secondary">
                  Ver y editar
                </Link>
              </div>
              <p className="muted">
                {round1(totals.calories)} kcal · P {round1(totals.protein)} g · C {round1(totals.carbs)} g · G{" "}
                {round1(totals.fat)} g
              </p>
              {items
                .sort((a, b) => a.createdAt - b.createdAt)
                .map((item) => (
                  <div className="food-item" key={item.id}>
                    <div className="food-info">
                      <strong>{item.name}</strong>
                      <span className="muted">
                        {item.quantity} {item.unit} · {round1(item.calories)} kcal
                      </span>
                    </div>
                  </div>
                ))}
            </section>
          );
        })
      )}
    </>
  );
}