import { useState, type FormEvent } from "react";
import type { FoodEntry, MealType } from "../types/nutrition";
import type { FoodItem } from "../nutrition/foodDatabase";
import { macrosForGrams, searchFoods } from "../nutrition/foodSearch";
import { ApproxToggle } from "./Approximate";

type FoodFormProps = {
  date: string;
  initial?: FoodEntry;
  onSave: (entry: FoodEntry) => Promise<void>;
  onCancel: () => void;
};

const meals: { value: MealType; label: string }[] = [
  { value: "desayuno", label: "Desayuno" },
  { value: "almuerzo", label: "Almuerzo" },
  { value: "cena", label: "Cena" },
  { value: "snack", label: "Snack" },
];

function parse(value: string): number {
  const text = value.trim();
  return text === "" ? NaN : Number(text.replace(",", "."));
}

function parseOptional(value: string): number {
  return value.trim() === "" ? 0 : parse(value);
}

export default function FoodForm({ date, initial, onSave, onCancel }: FoodFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [meal, setMeal] = useState<MealType>(initial?.meal ?? "almuerzo");
  const [quantity, setQuantity] = useState(initial ? String(initial.quantity) : "");
  const [unit, setUnit] = useState(initial?.unit ?? "g");
  const [calories, setCalories] = useState(initial ? String(initial.calories) : "");
  const [protein, setProtein] = useState(initial ? String(initial.protein) : "");
  const [carbs, setCarbs] = useState(initial ? String(initial.carbs) : "");
  const [fat, setFat] = useState(initial ? String(initial.fat) : "");
  const [approximate, setApproximate] = useState(initial?.approximate ?? false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<FoodItem | null>(null);
  const suggestions = picked ? [] : searchFoods(search);

  function applyFood(food: FoodItem, grams: number) {
    const m = macrosForGrams(food, grams);
    setCalories(String(m.calories));
    setProtein(String(m.protein));
    setCarbs(String(m.carbs));
    setFat(String(m.fat));
  }

  function pickFood(food: FoodItem) {
    const grams = food.unitGrams ?? 100;
    setPicked(food);
    setSearch(food.name);
    setName(food.name);
    setQuantity(String(grams));
    setUnit("g");
    setApproximate(true);
    applyFood(food, grams);
  }

  function handleQuantity(value: string) {
    setQuantity(value);
    if (picked && unit === "g") {
      const g = parse(value);
      if (g > 0) applyFood(picked, g);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const q = parse(quantity);
    const kcal = parse(calories);
    const p = parseOptional(protein);
    const c = parseOptional(carbs);
    const f = parseOptional(fat);

    if (!name.trim()) {
      setError("Escribe el nombre del alimento.");
      return;
    }
    if (!(q > 0)) {
      setError("La cantidad debe ser mayor que 0.");
      return;
    }
    if ([kcal, p, c, f].some((n) => !Number.isFinite(n) || n < 0)) {
      setError("Calorías y macros deben ser números de 0 o más.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSave({
        id: initial?.id ?? crypto.randomUUID(),
        date: initial?.date ?? date,
        createdAt: initial?.createdAt ?? Date.now(),
        meal,
        name: name.trim(),
        quantity: q,
        unit: unit.trim() || "porción",
        calories: kcal,
        protein: p,
        carbs: c,
        fat: f,
        approximate,
      });
    } catch {
      setError("No se pudo guardar. Intenta de nuevo.");
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{initial ? "Editar alimento" : "Registrar alimento"}</h2>

      {!initial && (
        <div className="search-box">
          <label className="field">
            Buscar en la base de alimentos (opcional)
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPicked(null);
              }}
              placeholder="Ej.: arroz, huevo, pollo…"
              autoComplete="off"
            />
          </label>
          {suggestions.length > 0 && (
            <ul className="suggestions">
              {suggestions.map((food) => (
                <li key={food.id}>
                  <button type="button" onClick={() => pickFood(food)}>
                    <strong>{food.name}</strong>
                    <span className="muted"> · {food.calories} kcal/100 g (aprox.)</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {picked && (
            <p className="muted" style={{ fontSize: "0.85rem", marginTop: 6 }}>
              Valores aproximados por 100 g. Cambia los gramos para recalcular o edita los campos a mano.
            </p>
          )}
        </div>
      )}

      <div className="form-grid">
        <label className="field wide">
          Nombre
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej.: Arroz cocido" />
        </label>

        <label className="field">
          Comida
          <select value={meal} onChange={(e) => setMeal(e.target.value as MealType)}>
            {meals.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Cantidad
          <input inputMode="decimal" value={quantity} onChange={(e) => handleQuantity(e.target.value)} />
        </label>

        <label className="field">
          Unidad o porción
          <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="g, taza, unidad…" />
        </label>

        <label className="field">
          Calorías (kcal)
          <input inputMode="decimal" value={calories} onChange={(e) => setCalories(e.target.value)} />
        </label>

        <label className="field">
          Proteínas (g)
          <input inputMode="decimal" value={protein} onChange={(e) => setProtein(e.target.value)} />
        </label>

        <label className="field">
          Carbohidratos (g)
          <input inputMode="decimal" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
        </label>

        <label className="field">
          Grasas (g)
          <input inputMode="decimal" value={fat} onChange={(e) => setFat(e.target.value)} />
        </label>
      </div>

      <ApproxToggle checked={approximate} onChange={setApproximate} />

      {error && <p className="error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Guardando…" : "Guardar"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}