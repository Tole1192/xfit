import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Barcode, ChevronLeft, ChevronRight, MessageSquareText, Pencil, Plus, Trash2 } from "lucide-react";
import { ApproxBadge } from "../components/Approximate";
import BarcodeEntry from "../components/BarcodeEntry";
import CalorieRing from "../components/CalorieRing";
import FoodForm from "../components/FoodForm";
import StatCard from "../components/StatCard";
import TextMealEntry from "../components/TextMealEntry";
import { useCalorieGoal } from "../hooks/useCalorieGoal";
import { useFoodLog } from "../hooks/useFoodLog";
import { countApproximate, remainingCalories, round1, sumMacros } from "../nutrition/calculations";
import type { FoodEntry, MealType } from "../types/nutrition";
import { formatDateLabel, shiftDateKey, toDateKey } from "../utils/date";

const mealOrder: { value: MealType; label: string }[] = [
  { value: "desayuno", label: "Desayuno" },
  { value: "almuerzo", label: "Almuerzo" },
  { value: "cena", label: "Cena" },
  { value: "snack", label: "Snack" },
];

function GoalForm({
  current,
  onSave,
  onCancel,
}: {
  current: number | null;
  onSave: (goal: number) => Promise<void>;
  onCancel?: () => void;
}) {
  const [value, setValue] = useState(current ? String(current) : "");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const n = Number(value.trim().replace(",", "."));
    if (!Number.isFinite(n) || n <= 0) {
      setError("Escribe un objetivo mayor que 0.");
      return;
    }
    setError("");
    await onSave(Math.round(n));
  }

  return (
    <form onSubmit={handleSubmit} className="goal-form">
      <label className="field">
        Objetivo diario (kcal)
        <input inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <div className="form-actions">
        <button type="submit" className="btn">
          Guardar objetivo
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

export default function Nutrition() {
  const [params] = useSearchParams();
  const fecha = params.get("fecha");
  const [date, setDate] = useState(fecha && /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : toDateKey());
  const [editing, setEditing] = useState<FoodEntry | "new" | "text" | "barcode" | null>(null);
  const [editingGoal, setEditingGoal] = useState(false);

  const { entries, loading, save, remove } = useFoodLog(date);
  const { goal, loading: goalLoading, update: updateGoal } = useCalorieGoal();

  const totals = sumMacros(entries);
  const consumed = Math.round(totals.calories);
  const approxCount = countApproximate(entries);

  async function handleSave(entry: FoodEntry) {
    await save(entry);
    setEditing(null);
  }

  async function handleSaveMany(newEntries: FoodEntry[]) {
    for (const entry of newEntries) {
      await save(entry);
    }
    setEditing(null);
  }

  async function handleDelete(entry: FoodEntry) {
    if (window.confirm(`¿Eliminar "${entry.name}"?`)) {
      await remove(entry.id);
    }
  }

  async function handleGoal(value: number) {
    await updateGoal(value);
    setEditingGoal(false);
  }

  return (
    <>
      <h1 className="screen-title">Nutrición</h1>
      <p className="screen-subtitle">Registro de comidas, calorías y macronutrientes.</p>

      <div className="date-nav">
        <button className="icon-btn" aria-label="Día anterior" onClick={() => setDate(shiftDateKey(date, -1))}>
          <ChevronLeft size={20} />
        </button>
        <div className="date-label">
          <strong>{formatDateLabel(date)}</strong>
          <input
            type="date"
            className="date-input"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
        </div>
        <button className="icon-btn" aria-label="Día siguiente" onClick={() => setDate(shiftDateKey(date, 1))}>
          <ChevronRight size={20} />
        </button>
      </div>

      <section className="card summary">
        <h2>Resumen del día</h2>

        {goalLoading ? (
          <p className="muted">Cargando…</p>
        ) : goal === null || editingGoal ? (
          <GoalForm
            current={goal}
            onSave={handleGoal}
            onCancel={goal !== null ? () => setEditingGoal(false) : undefined}
          />
        ) : (
          <div className="row">
            <CalorieRing consumed={consumed} goal={goal} />
            <div>
              <p>
                <strong>{consumed}</strong> de <strong>{goal}</strong> kcal
              </p>
              {remainingCalories(goal, consumed) < 0 ? (
                <p className="muted">Superaste tu objetivo por {Math.abs(remainingCalories(goal, consumed))} kcal.</p>
              ) : (
                <p className="muted">Te quedan {remainingCalories(goal, consumed)} kcal.</p>
              )}
              <button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={() => setEditingGoal(true)}>
                Cambiar objetivo
              </button>
            </div>
          </div>
        )}

        <div className="grid" style={{ marginTop: 16 }}>
          <StatCard label="Proteínas" value={round1(totals.protein)} unit="g" />
          <StatCard label="Carbohidratos" value={round1(totals.carbs)} unit="g" />
          <StatCard label="Grasas" value={round1(totals.fat)} unit="g" />
        </div>

        {approxCount > 0 && (
          <p className="inline-notice">
            Los totales incluyen {approxCount} alimento(s) con valores aproximados, así que son una estimación.
          </p>
        )}
      </section>

      {editing === "text" ? (
        <TextMealEntry date={date} onSave={handleSaveMany} onCancel={() => setEditing(null)} />
      ) : editing === "barcode" ? (
        <BarcodeEntry date={date} onSave={handleSave} onCancel={() => setEditing(null)} />
      ) : editing ? (
        <FoodForm
          key={editing === "new" ? "new" : editing.id}
          date={date}
          initial={editing === "new" ? undefined : editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <div className="quick-links">
          <button className="btn" onClick={() => setEditing("new")}>
            <Plus size={18} /> Registrar alimento
          </button>
          <button className="btn btn-secondary" onClick={() => setEditing("text")}>
            <MessageSquareText size={18} /> Registrar por texto
          </button>
          <button className="btn btn-secondary" onClick={() => setEditing("barcode")}>
            <Barcode size={18} /> Código de barras
          </button>
        </div>
      )}

      <section style={{ marginTop: 24 }}>
        <h2 className="section-title">Comidas del día</h2>

        {loading ? (
          <p className="muted">Cargando…</p>
        ) : entries.length === 0 ? (
          <div className="card">
            <p className="muted">No hay alimentos registrados este día.</p>
          </div>
        ) : (
          mealOrder.map(({ value, label }) => {
            const items = entries.filter((e) => e.meal === value);
            if (items.length === 0) return null;
            return (
              <div className="card meal-group" key={value}>
                <h3>{label}</h3>
                {items.map((item) => (
                  <div className="food-item" key={item.id}>
                    <div className="food-info">
                      <strong>
                        {item.name}
                        {item.approximate && <ApproxBadge />}
                      </strong>
                      <span className="muted">
                        {item.quantity} {item.unit} · {round1(item.calories)} kcal · P {round1(item.protein)} g · C{" "}
                        {round1(item.carbs)} g · G {round1(item.fat)} g
                      </span>
                    </div>
                    <div className="food-actions">
                      <button className="icon-btn" aria-label={`Editar ${item.name}`} onClick={() => setEditing(item)}>
                        <Pencil size={18} />
                      </button>
                      <button
                        className="icon-btn"
                        aria-label={`Eliminar ${item.name}`}
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })
        )}
      </section>
    </>
  );
}