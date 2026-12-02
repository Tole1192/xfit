import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Trash2 } from "lucide-react";
import ProgressBar from "../components/ProgressBar";
import StatCard from "../components/StatCard";
import { deleteWorkout, getAllWorkouts, saveWorkout } from "../storage/workoutRepository";
import {
  findPreviousBest,
  formatSet,
  getProgress,
  isExerciseDone,
  withExercises,
} from "../training/progress";
import type { Workout, WorkoutExercise, WorkoutSet } from "../types/training";
import { formatDateLabel } from "../utils/date";

export default function WorkoutSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [all, setAll] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    getAllWorkouts().then((list) => {
      if (cancelled) return;
      setAll(list);
      setWorkout(list.find((w) => w.id === id) ?? null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p className="muted">Cargando…</p>;

  if (!workout) {
    return (
      <>
        <h1 className="screen-title">Entrenamiento</h1>
        <section className="card" style={{ marginTop: 16 }}>
          <p className="muted">No se encontró este entrenamiento.</p>
          <Link to="/entrenamiento" className="btn" style={{ marginTop: 12 }}>
            Volver a rutinas
          </Link>
        </section>
      </>
    );
  }

  const current = workout;
  const progress = getProgress(current);

  function commit(exercises: WorkoutExercise[]) {
    const next = withExercises(current, exercises);
    setWorkout(next);
    setError("");
    saveWorkout(next).catch(() => setError("No se pudo guardar el último cambio."));
  }

  function updateSet(exIndex: number, setIndex: number, patch: Partial<WorkoutSet>) {
    commit(
      current.exercises.map((ex, i) =>
        i !== exIndex
          ? ex
          : { ...ex, sets: ex.sets.map((s, j) => (j === setIndex ? { ...s, ...patch } : s)) },
      ),
    );
  }

  function handleNumber(
    e: React.FocusEvent<HTMLInputElement>,
    exIndex: number,
    setIndex: number,
    field: "weight" | "reps",
    old: number,
  ) {
    const text = e.target.value.trim().replace(",", ".");
    const n = Number(text);
    const valid = text !== "" && Number.isFinite(n) && (field === "weight" ? n >= 0 : Number.isInteger(n) && n >= 1);
    if (valid && n !== old) {
      setNotice("");
      updateSet(exIndex, setIndex, { [field]: n });
    } else if (!valid) {
      e.target.value = String(old);
      setNotice(
        field === "weight"
          ? "El peso debe ser un número de 0 o más. Se mantuvo el valor anterior."
          : "Las repeticiones deben ser un entero de 1 o más. Se mantuvo el valor anterior.",
      );
    }
  }

  async function handleDiscard() {
    if (window.confirm("¿Descartar este entrenamiento? Se perderá su registro.")) {
      await deleteWorkout(current.id);
      navigate("/entrenamiento");
    }
  }

  return (
    <>
      <Link to="/entrenamiento" className="back-link">
        <ArrowLeft size={18} /> Rutinas
      </Link>
      <h1 className="screen-title">
        {current.routineName} · {current.dayName}
      </h1>
      <p className="screen-subtitle" style={{ textTransform: "capitalize" }}>
        {formatDateLabel(current.date)}
      </p>

      {current.finished && (
        <section className="card finished-banner">
          <CheckCircle2 size={22} />
          <div>
            <strong>Entrenamiento finalizado</strong>
            <p className="muted">Todos los ejercicios están completados. Puedes desmarcar una serie para reabrirlo.</p>
          </div>
        </section>
      )}

      <section className="card">
        <ProgressBar value={progress.setsDone} max={progress.setsTotal} label="Series completadas" />
        <div className="grid" style={{ marginTop: 16 }}>
          <StatCard label="Ejercicios completados" value={progress.exercisesDone} />
          <StatCard label="Ejercicios pendientes" value={progress.exercisesPending} />
          <StatCard label="Series pendientes" value={progress.setsPending} />
        </div>
      </section>

      {current.exercises.map((ex, exIndex) => {
        const previous = findPreviousBest(all, current, ex.name);
        const done = isExerciseDone(ex);
        return (
          <section className={`card workout-exercise ${done ? "done" : ""}`} key={ex.id}>
            <div className="day-header" style={{ textTransform: "none" }}>
              <h3>{ex.name}</h3>
              <span className="muted">
                {ex.sets.filter((s) => s.done).length}/{ex.sets.length} series
                {done ? " ✓" : ""}
              </span>
            </div>
            {ex.notes && <p className="muted">{ex.notes}</p>}
            <p className="muted" style={{ fontSize: "0.85rem" }}>
              {previous ? `Última vez: ${formatSet(previous)}` : "Primera vez que registras este ejercicio."}
            </p>

            {ex.sets.map((s, setIndex) => (
              <div className="set-row" key={setIndex}>
                <label className="set-check">
                  <input
                    type="checkbox"
                    checked={s.done}
                    onChange={(e) => updateSet(exIndex, setIndex, { done: e.target.checked })}
                  />
                  <span>Serie {setIndex + 1}</span>
                </label>
                <div className="set-inputs">
                  <input
                    aria-label={`Peso serie ${setIndex + 1}`}
                    inputMode="decimal"
                    key={`w-${setIndex}-${s.weight}`}
                    defaultValue={s.weight}
                    onBlur={(e) => handleNumber(e, exIndex, setIndex, "weight", s.weight)}
                  />
                  <span className="muted">kg ×</span>
                  <input
                    aria-label={`Repeticiones serie ${setIndex + 1}`}
                    inputMode="numeric"
                    key={`r-${setIndex}-${s.reps}`}
                    defaultValue={s.reps}
                    onBlur={(e) => handleNumber(e, exIndex, setIndex, "reps", s.reps)}
                  />
                </div>
              </div>
            ))}
          </section>
        );
      })}

      {notice && <p className="inline-notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      <button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={handleDiscard}>
        <Trash2 size={18} /> Descartar entrenamiento
      </button>
    </>
  );
}