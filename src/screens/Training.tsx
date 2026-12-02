import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pencil, Play, Plus, Trash2 } from "lucide-react";
import RoutineEditor from "../components/RoutineEditor";
import { useRoutines } from "../hooks/useRoutines";
import { getAllWorkouts, saveWorkout } from "../storage/workoutRepository";
import { createWorkout } from "../training/progress";
import type { Routine, RoutineDay, Workout } from "../types/training";
import { toDateKey } from "../utils/date";

export default function Training() {
  const navigate = useNavigate();
  const { routines, loading, save, remove } = useRoutines();
  const [editing, setEditing] = useState<Routine | "new" | null>(null);
  const [active, setActive] = useState<Workout | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAllWorkouts().then((list) => {
      if (!cancelled) setActive(list.find((w) => !w.finished) ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave(routine: Routine) {
    await save(routine);
    setEditing(null);
  }

  async function handleDelete(routine: Routine) {
    if (window.confirm(`¿Eliminar la rutina "${routine.name}"? Tu historial de entrenamientos se conserva.`)) {
      await remove(routine.id);
    }
  }

  async function handleStart(routine: Routine, day: RoutineDay) {
    if (active && !window.confirm("Ya tienes un entrenamiento en curso. ¿Iniciar uno nuevo de todas formas?")) {
      return;
    }
    const workout = createWorkout(routine, day, toDateKey());
    await saveWorkout(workout);
    navigate(`/entrenamiento/${workout.id}`);
  }

  if (editing) {
    return (
      <>
        <h1 className="screen-title">Entrenamiento</h1>
        <p className="screen-subtitle">Rutinas, ejercicios y seguimiento de series.</p>
        <RoutineEditor
          key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? undefined : editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      </>
    );
  }

  return (
    <>
      <h1 className="screen-title">Entrenamiento</h1>
      <p className="screen-subtitle">Rutinas, ejercicios y seguimiento de series.</p>

      {active && (
        <section className="card active-banner">
          <div>
            <strong>Entrenamiento en curso</strong>
            <p className="muted">
              {active.routineName} · {active.dayName}
            </p>
          </div>
          <Link to={`/entrenamiento/${active.id}`} className="btn">
            Continuar
          </Link>
        </section>
      )}

      <button className="btn" onClick={() => setEditing("new")}>
        <Plus size={18} /> Nueva rutina
      </button>

      <section style={{ marginTop: 24 }}>
        <h2 className="section-title">Mis rutinas</h2>

        {loading ? (
          <p className="muted">Cargando…</p>
        ) : routines.length === 0 ? (
          <div className="card">
            <p className="muted">Aún no has creado rutinas.</p>
          </div>
        ) : (
          routines.map((routine) => (
            <div className="card meal-group" key={routine.id}>
              <div className="day-header">
                <h3>{routine.name}</h3>
                <div className="food-actions">
                  <button className="icon-btn" aria-label={`Editar ${routine.name}`} onClick={() => setEditing(routine)}>
                    <Pencil size={18} />
                  </button>
                  <button className="icon-btn" aria-label={`Eliminar ${routine.name}`} onClick={() => handleDelete(routine)}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              {routine.days.map((day) => (
                <div className="food-item" key={day.id}>
                  <div className="food-info">
                    <strong>{day.name}</strong>
                    <span className="muted">
                      {day.exercises.map((e) => `${e.name} (${e.sets}×${e.reps})`).join(", ")}
                    </span>
                  </div>
                  <button className="btn" onClick={() => handleStart(routine, day)}>
                    <Play size={16} /> Iniciar
                  </button>
                </div>
              ))}
            </div>
          ))
        )}
      </section>
    </>
  );
}