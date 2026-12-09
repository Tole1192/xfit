import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllFoods } from "../storage/foodRepository";
import { getAllWorkouts } from "../storage/workoutRepository";
import { round1, sumMacros } from "../nutrition/calculations";
import { bestSet, compareSets, findPreviousBest, formatSet, getProgress } from "../training/progress";
import type { FoodEntry } from "../types/nutrition";
import type { Workout } from "../types/training";
import { formatDateLabel } from "../utils/date";
import { ApproxBadge } from "../components/Approximate";

function FoodHistory() {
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

  const byDate = new Map<string, FoodEntry[]>();
  for (const e of entries) {
    byDate.set(e.date, [...(byDate.get(e.date) ?? []), e]);
  }
  const days = [...byDate.keys()].sort().reverse();

  if (loading) return <p className="muted">Cargando…</p>;
  if (days.length === 0) {
    return (
      <section className="card">
        <p className="muted">Aún no hay comidas registradas.</p>
      </section>
    );
  }

  return (
    <>
      {days.map((day) => {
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
            {[...items]
              .sort((a, b) => a.createdAt - b.createdAt)
              .map((item) => (
                <div className="food-item" key={item.id}>
                  <div className="food-info">
                     <strong>
                      {item.name}
                      {item.approximate && <ApproxBadge />}
                    </strong>
                    <span className="muted">
                      {item.quantity} {item.unit} · {round1(item.calories)} kcal
                    </span>
                  </div>
                </div>
              ))}
          </section>
        );
      })}
    </>
  );
}

function WorkoutHistory() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getAllWorkouts().then((data) => {
      if (!cancelled) {
        setWorkouts(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p className="muted">Cargando…</p>;
  if (workouts.length === 0) {
    return (
      <section className="card">
        <p className="muted">Aún no has registrado entrenamientos.</p>
      </section>
    );
  }

  return (
    <>
      {workouts.map((w) => {
        const progress = getProgress(w);
        return (
          <section className="card meal-group" key={w.id}>
            <div className="day-header" style={{ textTransform: "none" }}>
              <h3>
                {w.routineName} · {w.dayName}
              </h3>
              <Link to={`/entrenamiento/${w.id}`} className="btn btn-secondary">
                Ver
              </Link>
            </div>
            <p className="muted" style={{ textTransform: "capitalize" }}>
              {formatDateLabel(w.date)}
            </p>
            <p className="muted">
              {w.finished ? "Finalizado" : "En curso"} · {progress.setsDone}/{progress.setsTotal} series ·{" "}
              {progress.percent}%
            </p>

            {w.exercises.map((ex) => {
              const best = bestSet(ex);
              const cmp = best ? compareSets(best, findPreviousBest(workouts, w, ex.name)) : null;
              return (
                <div className="food-item" key={ex.id}>
                  <div className="food-info">
                    <strong>{ex.name}</strong>
                    <span className="muted">
                      {best ? `Mejor serie: ${formatSet(best)}` : "Sin series completadas"}
                    </span>
                    {cmp && <span className={`trend ${cmp.trend}`}>{cmp.text}</span>}
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </>
  );
}

export default function History() {
  const [tab, setTab] = useState<"comidas" | "entrenamientos">("comidas");

  return (
    <>
      <h1 className="screen-title">Historial</h1>
      <p className="screen-subtitle">Comidas y entrenamientos anteriores.</p>

      <div className="tabs">
        <button className={tab === "comidas" ? "tab active" : "tab"} onClick={() => setTab("comidas")}>
          Comidas
        </button>
        <button className={tab === "entrenamientos" ? "tab active" : "tab"} onClick={() => setTab("entrenamientos")}>
          Entrenamientos
        </button>
      </div>

      {tab === "comidas" ? <FoodHistory /> : <WorkoutHistory />}
    </>
  );
}