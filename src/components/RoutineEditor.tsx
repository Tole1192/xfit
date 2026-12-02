import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { ExerciseTemplate, Routine, RoutineDay } from "../types/training";

type DraftExercise = {
  id: string;
  name: string;
  sets: string;
  reps: string;
  weight: string;
  notes: string;
};

type DraftDay = {
  id: string;
  name: string;
  exercises: DraftExercise[];
};

type RoutineEditorProps = {
  initial?: Routine;
  onSave: (routine: Routine) => Promise<void>;
  onCancel: () => void;
};

function newExercise(): DraftExercise {
  return { id: crypto.randomUUID(), name: "", sets: "3", reps: "10", weight: "", notes: "" };
}

function newDay(n: number): DraftDay {
  return { id: crypto.randomUUID(), name: `Día ${n}`, exercises: [newExercise()] };
}

function toDraftDays(routine?: Routine): DraftDay[] {
  if (!routine) return [newDay(1)];
  return routine.days.map((d) => ({
    id: d.id,
    name: d.name,
    exercises: d.exercises.map((e) => ({
      id: e.id,
      name: e.name,
      sets: String(e.sets),
      reps: String(e.reps),
      weight: e.weight ? String(e.weight) : "",
      notes: e.notes ?? "",
    })),
  }));
}

function num(value: string): number {
  const text = value.trim();
  return text === "" ? NaN : Number(text.replace(",", "."));
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export default function RoutineEditor({ initial, onSave, onCancel }: RoutineEditorProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [days, setDays] = useState<DraftDay[]>(() => toDraftDays(initial));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateDay(dayId: string, patch: Partial<DraftDay>) {
    setDays((prev) => prev.map((d) => (d.id === dayId ? { ...d, ...patch } : d)));
  }

  function updateExercise(dayId: string, exId: string, patch: Partial<DraftExercise>) {
    setDays((prev) =>
      prev.map((d) =>
        d.id === dayId ? { ...d, exercises: d.exercises.map((e) => (e.id === exId ? { ...e, ...patch } : e)) } : d,
      ),
    );
  }

  function addExercise(dayId: string) {
    setDays((prev) => prev.map((d) => (d.id === dayId ? { ...d, exercises: [...d.exercises, newExercise()] } : d)));
  }

  function removeExercise(dayId: string, exId: string) {
    setDays((prev) =>
      prev.map((d) => (d.id === dayId ? { ...d, exercises: d.exercises.filter((e) => e.id !== exId) } : d)),
    );
  }

  function moveExercise(dayId: string, index: number, direction: -1 | 1) {
    setDays((prev) =>
      prev.map((d) => (d.id === dayId ? { ...d, exercises: move(d.exercises, index, index + direction) } : d)),
    );
  }

  function removeDay(dayId: string) {
    setDays((prev) => prev.filter((d) => d.id !== dayId));
  }

  async function handleSave() {
    if (!name.trim()) return setError("Escribe el nombre de la rutina.");
    if (days.length === 0) return setError("La rutina necesita al menos un día.");

    const builtDays: RoutineDay[] = [];
    for (const day of days) {
      if (!day.name.trim()) return setError("Todos los días necesitan un nombre.");
      if (day.exercises.length === 0) return setError(`"${day.name}" necesita al menos un ejercicio.`);

      const exercises: ExerciseTemplate[] = [];
      for (const ex of day.exercises) {
        const sets = num(ex.sets);
        const reps = num(ex.reps);
        const weight = ex.weight.trim() === "" ? 0 : num(ex.weight);

        if (!ex.name.trim()) return setError(`Hay un ejercicio sin nombre en "${day.name}".`);
        if (!Number.isInteger(sets) || sets < 1) return setError(`"${ex.name}": las series deben ser un entero de 1 o más.`);
        if (!Number.isInteger(reps) || reps < 1) return setError(`"${ex.name}": las repeticiones deben ser un entero de 1 o más.`);
        if (!Number.isFinite(weight) || weight < 0) return setError(`"${ex.name}": el peso debe ser 0 o más.`);

        exercises.push({
          id: ex.id,
          name: ex.name.trim(),
          sets,
          reps,
          weight,
          notes: ex.notes.trim() || undefined,
        });
      }
      builtDays.push({ id: day.id, name: day.name.trim(), exercises });
    }

    setError("");
    setSaving(true);
    try {
      await onSave({
        id: initial?.id ?? crypto.randomUUID(),
        createdAt: initial?.createdAt ?? Date.now(),
        name: name.trim(),
        days: builtDays,
      });
    } catch {
      setError("No se pudo guardar. Intenta de nuevo.");
      setSaving(false);
    }
  }

  return (
    <div>
      <section className="card">
        <h2>{initial ? "Editar rutina" : "Nueva rutina"}</h2>
        <label className="field">
          Nombre de la rutina
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej.: Push Pull Legs" />
        </label>
      </section>

      {days.map((day, dayIndex) => (
        <section className="card day-block" key={day.id}>
          <div className="day-block-header">
            <label className="field grow">
              Nombre del día
              <input
                value={day.name}
                onChange={(e) => updateDay(day.id, { name: e.target.value })}
                placeholder="Ej.: Pecho y tríceps"
              />
            </label>
            <button
              className="icon-btn"
              aria-label={`Eliminar ${day.name || `día ${dayIndex + 1}`}`}
              onClick={() => removeDay(day.id)}
            >
              <Trash2 size={18} />
            </button>
          </div>

          {day.exercises.map((ex, exIndex) => (
            <div className="exercise-row" key={ex.id}>
              <div className="exercise-fields">
                <label className="field exercise-name">
                  Ejercicio
                  <input
                    value={ex.name}
                    onChange={(e) => updateExercise(day.id, ex.id, { name: e.target.value })}
                    placeholder="Ej.: Press banca"
                  />
                </label>
                <label className="field">
                  Series
                  <input
                    inputMode="numeric"
                    value={ex.sets}
                    onChange={(e) => updateExercise(day.id, ex.id, { sets: e.target.value })}
                  />
                </label>
                <label className="field">
                  Reps
                  <input
                    inputMode="numeric"
                    value={ex.reps}
                    onChange={(e) => updateExercise(day.id, ex.id, { reps: e.target.value })}
                  />
                </label>
                <label className="field">
                  Peso (kg)
                  <input
                    inputMode="decimal"
                    value={ex.weight}
                    onChange={(e) => updateExercise(day.id, ex.id, { weight: e.target.value })}
                  />
                </label>
                <label className="field exercise-notes">
                  Notas (opcional)
                  <input value={ex.notes} onChange={(e) => updateExercise(day.id, ex.id, { notes: e.target.value })} />
                </label>
              </div>
              <div className="exercise-actions">
                <button
                  className="icon-btn"
                  aria-label="Subir ejercicio"
                  disabled={exIndex === 0}
                  onClick={() => moveExercise(day.id, exIndex, -1)}
                >
                  <ArrowUp size={18} />
                </button>
                <button
                  className="icon-btn"
                  aria-label="Bajar ejercicio"
                  disabled={exIndex === day.exercises.length - 1}
                  onClick={() => moveExercise(day.id, exIndex, 1)}
                >
                  <ArrowDown size={18} />
                </button>
                <button className="icon-btn" aria-label="Eliminar ejercicio" onClick={() => removeExercise(day.id, ex.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}

          <button className="btn btn-secondary" onClick={() => addExercise(day.id)}>
            <Plus size={18} /> Agregar ejercicio
          </button>
        </section>
      ))}

      <button className="btn btn-secondary" onClick={() => setDays((prev) => [...prev, newDay(prev.length + 1)])}>
        <Plus size={18} /> Agregar día
      </button>

      {error && <p className="error">{error}</p>}

      <div className="form-actions">
        <button className="btn" onClick={handleSave} disabled={saving}>
          {saving ? "Guardando…" : "Guardar rutina"}
        </button>
        <button className="btn btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </div>
  );
}