import { useState } from "react";
import { ScanBarcode } from "lucide-react";
import { createEntry, isValidBarcode, macrosForProduct, normalizeBarcode, toCatalogProduct } from "../nutrition/barcode";
import { lookupBarcode } from "../nutrition/productLookup";
import { saveProduct } from "../storage/productRepository";
import type { FoodEntry, MealType } from "../types/nutrition";
import type { CatalogProduct } from "../types/product";
import { ApproxToggle } from "./Approximate";
import BarcodeScanner from "./BarcodeScanner";

type Props = {
  date: string;
  onSave: (entry: FoodEntry) => Promise<void>;
  onCancel: () => void;
};

type Found = { product: CatalogProduct; origin: "local" | "online" | "manual"; missingMacros: boolean };

const meals: { value: MealType; label: string }[] = [
  { value: "desayuno", label: "Desayuno" },
  { value: "almuerzo", label: "Almuerzo" },
  { value: "cena", label: "Cena" },
  { value: "snack", label: "Snack" },
];

function num(value: string): number {
  const text = value.trim();
  return text === "" ? NaN : Number(text.replace(",", "."));
}

function numOptional(value: string): number {
  return value.trim() === "" ? 0 : num(value);
}

function ProductEntryForm({
  found,
  date,
  onSave,
  onCancel,
}: {
  found: Found;
  date: string;
  onSave: (entry: FoodEntry) => Promise<void>;
  onCancel: () => void;
}) {
  const { product, origin, missingMacros } = found;
  const startGrams = product.servingGrams ?? 100;

  const [name, setName] = useState(product.brand ? `${product.name} (${product.brand})` : product.name);
  const [meal, setMeal] = useState<MealType>("almuerzo");
  const [grams, setGrams] = useState(String(startGrams));
  const [calories, setCalories] = useState(() => String(macrosForProduct(product, startGrams).calories));
  const [protein, setProtein] = useState(() => String(macrosForProduct(product, startGrams).protein));
  const [carbs, setCarbs] = useState(() => String(macrosForProduct(product, startGrams).carbs));
  const [fat, setFat] = useState(() => String(macrosForProduct(product, startGrams).fat));
  // Los datos de Open Food Facts son de la comunidad; los que creaste tú desde la etiqueta no
  const [approximate, setApproximate] = useState(product.source !== "manual");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function changeGrams(value: string) {
    setGrams(value);
    const g = num(value);
    if (g > 0) {
      const m = macrosForProduct(product, g);
      setCalories(String(m.calories));
      setProtein(String(m.protein));
      setCarbs(String(m.carbs));
      setFat(String(m.fat));
    }
  }

  async function handleSave() {
    const g = num(grams);
    const kcal = num(calories);
    const p = numOptional(protein);
    const c = numOptional(carbs);
    const f = numOptional(fat);

    if (!name.trim()) return setError("Escribe el nombre del alimento.");
    if (!(g > 0)) return setError("Los gramos deben ser mayores que 0.");
    if (!Number.isFinite(kcal) || kcal < 0) return setError("Indica las calorías (0 o más).");
    if ([p, c, f].some((n) => !Number.isFinite(n) || n < 0)) return setError("Los macros deben ser números de 0 o más.");

    setError("");
    setSaving(true);
    try {
      await onSave(
        createEntry({
          date,
          meal,
          name: name.trim(),
          quantity: g,
          unit: "g",
          calories: kcal,
          protein: p,
          carbs: c,
          fat: f,
          approximate,
        }),
      );
    } catch {
      setError("No se pudo guardar. Intenta de nuevo.");
      setSaving(false);
    }
  }

  return (
    <div className="parsed-row">
      <p className="muted">
        Valores por 100 g: {product.calories} kcal · P {product.protein} g · C {product.carbs} g · G {product.fat} g
      </p>
      {origin === "online" && (
        <p className="source-note">
          Datos de <a href="https://world.openfoodfacts.org" target="_blank" rel="noreferrer">Open Food Facts</a>, aportados
          por su comunidad (licencia ODbL). Pueden tener errores: revisa contra la etiqueta.
        </p>
      )}
      {origin === "local" && <p className="source-note">Producto de tu catálogo local.</p>}
      {origin === "manual" && <p className="source-note">Producto creado por ti y guardado en tu catálogo.</p>}
      {missingMacros && (
        <p className="inline-notice">Faltaban algunos macros en la base y se pusieron en 0. Complétalos si los conoces.</p>
      )}
      <p className="inline-notice">Estimación aproximada: revisa y corrige antes de guardar.</p>

      <div className="form-grid" style={{ marginTop: 12 }}>
        <label className="field wide">
          Nombre
          <input value={name} onChange={(e) => setName(e.target.value)} />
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
          Gramos {product.servingGrams ? `(porción: ${product.servingGrams} g)` : ""}
          <input inputMode="decimal" value={grams} onChange={(e) => changeGrams(e.target.value)} />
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
        <button className="btn" type="button" onClick={handleSave} disabled={saving}>
          {saving ? "Guardando…" : "Guardar"}
        </button>
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

export default function BarcodeEntry({ date, onSave, onCancel }: Props) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [scanning, setScanning] = useState(false);

  const [manualCode, setManualCode] = useState<string | null>(null);
  const [mName, setMName] = useState("");
  const [mCalories, setMCalories] = useState("");
  const [mProtein, setMProtein] = useState("");
  const [mCarbs, setMCarbs] = useState("");
  const [mFat, setMFat] = useState("");
  const [mError, setMError] = useState("");

  function openManual(barcode: string, name = "") {
    setManualCode(barcode);
    setMName(name);
    setMCalories("");
    setMProtein("");
    setMCarbs("");
    setMFat("");
    setMError("");
  }

  async function search(raw: string = code) {
    const barcode = normalizeBarcode(raw);
    if (!isValidBarcode(barcode)) {
      setMessage("Código no válido. Revisa los dígitos (8, 12, 13 o 14 números).");
      return;
    }
    setScanning(false);
    setLoading(true);
    setFound(null);
    setManualCode(null);
    setMessage("");

    const result = await lookupBarcode(barcode);
    setLoading(false);

    switch (result.kind) {
      case "local":
        setFound({ product: result.product, origin: "local", missingMacros: false });
        break;
      case "online":
        setFound({ product: result.product, origin: "online", missingMacros: result.missingMacros });
        break;
      case "partial":
        setMessage("El producto existe en Open Food Facts pero no tiene información nutricional. Complétala a mano.");
        openManual(barcode, result.brand ? `${result.name} (${result.brand})` : result.name);
        break;
      case "not-found":
        setMessage("No encontré este producto. Puedes crearlo a mano y quedará guardado para la próxima vez.");
        openManual(barcode);
        break;
      case "error":
        setMessage(`${result.message} Mientras tanto puedes crearlo a mano.`);
        openManual(barcode);
        break;
    }
  }

  function handleDetected(detected: string) {
    setCode(detected);
    void search(detected);
  }

  async function saveManual() {
    if (manualCode === null) return;
    const kcal = num(mCalories);
    const p = numOptional(mProtein);
    const c = numOptional(mCarbs);
    const f = numOptional(mFat);

    if (!mName.trim()) return setMError("Escribe el nombre del producto.");
    if (!Number.isFinite(kcal) || kcal < 0) return setMError("Indica las calorías por 100 g (0 o más).");
    if ([p, c, f].some((n) => !Number.isFinite(n) || n < 0)) return setMError("Los macros deben ser números de 0 o más.");

    const product = toCatalogProduct(
      manualCode,
      { name: mName.trim(), nutrition: { calories: kcal, protein: p, carbs: c, fat: f } },
      "manual",
    );
    try {
      await saveProduct(product);
    } catch {
      return setMError("No se pudo guardar el producto. Intenta de nuevo.");
    }
    setManualCode(null);
    setMessage("");
    setFound({ product, origin: "manual", missingMacros: false });
  }

  return (
    <section className="card form">
      <h2>Registrar por código de barras</h2>

      <div className="barcode-row">
        <label className="field grow">
          Código de barras (los números bajo las barras)
          <input
            inputMode="numeric"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void search();
            }}
            placeholder="Ej.: 3017624010701"
          />
        </label>
        <button className="btn" type="button" onClick={() => void search()} disabled={loading || !code.trim()}>
          {loading ? "Buscando…" : "Buscar"}
        </button>
        <button className="btn btn-secondary" type="button" onClick={() => setScanning((s) => !s)} disabled={loading}>
          <ScanBarcode size={18} /> Escanear
        </button>
      </div>

      {scanning && <BarcodeScanner onDetected={handleDetected} onClose={() => setScanning(false)} />}

      {message && <p className="inline-notice">{message}</p>}

      {manualCode !== null && (
        <div className="parsed-row">
          <h3 style={{ marginBottom: 8 }}>Crear producto {manualCode}</h3>
          <p className="muted" style={{ marginBottom: 12 }}>
            Ingresa los valores por 100 g (o 100 ml) tal como aparecen en la etiqueta.
          </p>
          <div className="form-grid">
            <label className="field wide">
              Nombre
              <input value={mName} onChange={(e) => setMName(e.target.value)} />
            </label>
            <label className="field">
              Calorías (kcal)
              <input inputMode="decimal" value={mCalories} onChange={(e) => setMCalories(e.target.value)} />
            </label>
            <label className="field">
              Proteínas (g)
              <input inputMode="decimal" value={mProtein} onChange={(e) => setMProtein(e.target.value)} />
            </label>
            <label className="field">
              Carbohidratos (g)
              <input inputMode="decimal" value={mCarbs} onChange={(e) => setMCarbs(e.target.value)} />
            </label>
            <label className="field">
              Grasas (g)
              <input inputMode="decimal" value={mFat} onChange={(e) => setMFat(e.target.value)} />
            </label>
          </div>
          {mError && <p className="error">{mError}</p>}
          <div className="form-actions">
            <button className="btn" type="button" onClick={saveManual}>
              Guardar producto y continuar
            </button>
          </div>
        </div>
      )}

      {found && (
        <ProductEntryForm
          key={found.product.barcode}
          found={found}
          date={date}
          onSave={onSave}
          onCancel={onCancel}
        />
      )}

      {!found && (
        <div className="form-actions">
          <button className="btn btn-secondary" type="button" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      )}
    </section>
  );
}