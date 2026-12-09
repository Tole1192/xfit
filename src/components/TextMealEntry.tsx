import { useState } from "react";
import { Trash2 } from "lucide-react";
import { FOODS } from "../nutrition/foodDatabase";
import { macrosForGrams } from "../nutrition/foodSearch";
import { detectMeal, parseMealText, type ParsedItem } from "../nutrition/textParser";
import type { FoodEntry, MealType } from "../types/nutrition";
import { ApproxToggle } from "./Approximate";

type Row = {
  key: string;
  foodId: string | null;
  name: string;
  grams: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  assumed: boolean;
  approximate: boolean;
};

type Props = {
  date: string;
  onSave: (entries: FoodEntry[]) => Promise<void>;
  onCancel: () => void;
};

const meals: { value: MealType; label: string }[] = [
  { value: "desayuno", label: "Desayuno" },
  { value: "almuerzo", label: "Almuerzo" },
  { value: "cena", label: "Cena" },
  { value: "snack", label: "Snack" },
];

function toRow(item: ParsedItem): Row {
  if (!item.food) {
    return {
      key: crypto.randomUUID(),
      foodId: null,
      name: item.raw,
      grams: "",
      calories: "",
      protein: "",
      carbs: "",
      fat: "",
      assumed: true,
      approximate: false,
    };
  }
  const m = macrosForGrams(item.food, item.grams);
  return {
    key: crypto.randomUUID(),
    foodId: item.food.id,
    name: item.food.name,
    grams: String(item.grams),
    calories: String(m.calories),
    protein: String(m.protein),
    carbs: String(m.carbs),
    fat: String(m.fat),
    assumed: item.assumed,
    approximate: true,
  };
}

function num(value: string): number {
  const text = value.trim();
  return text === "" ? NaN : Number(text.replace(",", "."));
}

function numOptional(value: string): number {
  return value.trim() === "" ? 0 : num(value);
}

export default function TextMealEntry({ date, onSave, onCancel }: Props) {
  const [text, setText] = useState("");
  const [meal, setMeal] = useState<MealType>("almuerzo");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function interpret() {
    const items = parseMealText(text);
    if (items.length === 0) {
      setRows(null);
      setError("No pude identificar alimentos. Prueba con algo como: 2 huevos, arroz y una vienesa.");
      return;
    }
    setError("");
    setRows(items.map(toRow));
    const detected = detectMeal(text);
    if (detected) setMeal(detected);
  }

  function updateRow(key: string, patch: Partial<Row>) {
    setRows((prev) => prev && prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function changeGrams(row: Row, value: string) {
    const food = FOODS.find((f) => f.id === row.foodId);
    const g = num(value);
    if (food && g > 0) {
      const m = macrosForGrams(food, g);
      updateRow(row.key, {
        grams: value,
        assumed: false,
        calories: String(m.calories),
        protein: String(m.protein),
        carbs: String(m.carbs),
        fat: String(m.fat),
      });
    } else {
      updateRow(row.key, { grams: value });
    }
  }

  function removeRow(key: string) {
    setRows((prev) => {
      const next = prev ? prev.filter((r) => r.key !== key) : prev;
      return next && next.length > 0 ? next : null;
    });
  }

  async function handleSave() {
    if (!rows || rows.length === 0) return;

    const entries: FoodEntry[] = [];
    const base = Date.now();
    for (const [i, r] of rows.entries()) {
      const label = r.name.trim() || "un alimento";
      const grams = num(r.grams);
      const kcal = num(r.calories);
      const p = numOptional(r.protein);
      const c = numOptional(r.carbs);
      const f = numOptional(r.fat);

      if (!r.name.trim()) return setError("Todos los alimentos necesitan un nombre.");
      if (!(grams > 0)) return setError(`"${label}": indica los gramos (mayor que 0).`);
      if (!Number.isFinite(kcal) || kcal < 0) return setError(`"${label}": indica las calorías (0 o más).`);
      if ([p, c, f].some((n) => !Number.isFinite(n) || n < 0)) {
        return setError(`"${label}": los macros deben ser números de 0 o más.`);
      }

      entries.push({
        id: crypto.randomUUID(),
        date,
        createdAt: base + i,
        meal,
        name: r.name.trim(),
        quantity: grams,
        unit: "g",
        calories: kcal,
        protein: p,
        carbs: c,
        fat: f,
        approximate: r.approximate,
      });
    }

    setError("");
    setSaving(true);
    try {
      await onSave(entries);
    } catch {
      setError("No se pudo guardar. Intenta de nuevo.");
      setSaving(false);
    }
  }

  return (
    <section className="card form">
      <h2>Registrar por texto</h2>
      <label className="field">
        Describe lo que comiste
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ej.: Comí 2 huevos, arroz y una vienesa"
        />
      </label>

      <div className="form-actions">
        <button className="btn" type="button" onClick={interpret} disabled={!text.trim()}>
          Interpretar
        </button>
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>

      {rows && (
        <>
          <p className="inline-notice">
            Estimación aproximada: los valores salen de una base general y pueden variar. Revisa y corrige antes de
            guardar.
          </p>

          <label className="field" style={{ maxWidth: 220, marginTop: 12 }}>
            Comida
            <select value={meal} onChange={(e) => setMeal(e.target.value as MealType)}>
              {meals.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          {rows.map((r) => (
            <div className="parsed-row" key={r.key}>
              <div className="day-block-header">
                <label className="field grow">
                  Nombre
                  <input value={r.name} onChange={(e) => updateRow(r.key, { name: e.target.value })} />
                </label>
                <button className="icon-btn" aria-label={`Quitar ${r.name}`} onClick={() => removeRow(r.key)}>
                  <Trash2 size={18} />
                </button>
              </div>

              {r.foodId === null && (
                <p className="inline-notice">No encontrado en la base: completa los gramos y valores a mano, o quítalo.</p>
              )}
              {r.foodId !== null && r.assumed && (
                <p className="inline-notice">No indicaste la cantidad: se supuso una porción. Ajusta los gramos.</p>
              )}

              <div className="form-grid">
                <label className="field">
                  Gramos
                  <input inputMode="decimal" value={r.grams} onChange={(e) => changeGrams(r, e.target.value)} />
                </label>
                <label className="field">
                  Calorías (kcal)
                  <input
                    inputMode="decimal"
                    value={r.calories}
                    onChange={(e) => updateRow(r.key, { calories: e.target.value })}
                  />
                </label>
                <label className="field">
                  Proteínas (g)
                  <input
                    inputMode="decimal"
                    value={r.protein}
                    onChange={(e) => updateRow(r.key, { protein: e.target.value })}
                  />
                </label>
                <label className="field">
                  Carbohidratos (g)
                  <input
                    inputMode="decimal"
                    value={r.carbs}
                    onChange={(e) => updateRow(r.key, { carbs: e.target.value })}
                  />
                </label>
                <label className="field">
                  Grasas (g)
                  <input
                    inputMode="decimal"
                    value={r.fat}
                    onChange={(e) => updateRow(r.key, { fat: e.target.value })}
                  />
                </label>
              </div>

              <ApproxToggle checked={r.approximate} onChange={(value) => updateRow(r.key, { approximate: value })} />
            </div>
          ))}

          <div className="form-actions">
            <button className="btn" type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Guardando…" : `Guardar ${rows.length} alimento(s)`}
            </button>
          </div>
        </>
      )}

      {error && <p className="error">{error}</p>}
    </section>
  );
}