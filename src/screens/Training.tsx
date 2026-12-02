import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import RoutineEditor from "../components/RoutineEditor";
import { useRoutines } from "../hooks/useRoutines";
import type { Routine } from "../types/training";

export default function Training() {
  const { routines, loading, save, remove } = useRoutines();
  const [editing, setEditing] = useState<Routine | "new" | null>(null);

  async function handleSave(routine: Routine) {
    await save(routine);
    setEditing(null);
  }

  async function handleDelete(routine: Routine) {
    if (window.confirm(`¿Eliminar la rutina "${routine.name}"?`)) {
      await remove(routine.id);
    }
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
                <p className="muted" key={day.id}>
                  <strong>{day.name}</strong>: {day.exercises.map((e) => `${e.name} (${e.sets}×${e.reps})`).join(", ")}
                </p>
              ))}
            </div>
          ))
        )}
      </section>
    </>
  );
}