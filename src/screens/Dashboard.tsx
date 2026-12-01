import { Link } from "react-router-dom";
import { Dumbbell, History, Utensils } from "lucide-react";
import CalorieRing from "../components/CalorieRing";
import ProgressBar from "../components/ProgressBar";
import StatCard from "../components/StatCard";
import { useCalorieGoal } from "../hooks/useCalorieGoal";
import { useFoodLog } from "../hooks/useFoodLog";
import { round1, sumMacros } from "../nutrition/calculations";
import { toDateKey } from "../utils/date";

export default function Dashboard() {
  const { entries } = useFoodLog(toDateKey());
  const { goal } = useCalorieGoal();
  const totals = sumMacros(entries);

  return (
    <>
      <h1 className="screen-title">Hoy</h1>
      <p className="screen-subtitle">Resumen de tu alimentación y entrenamiento.</p>

      <div className="grid">
        <section className="card">
          <h2>Nutrición</h2>

          {goal !== null && (
            <div className="row" style={{ marginBottom: 16 }}>
              <CalorieRing consumed={Math.round(totals.calories)} goal={goal} />
              <p className="muted">
                {Math.round(totals.calories)} de {goal} kcal
              </p>
            </div>
          )}

          <div className="grid">
            <StatCard label="Proteínas" value={round1(totals.protein)} unit="g" />
            <StatCard label="Carbohidratos" value={round1(totals.carbs)} unit="g" />
            <StatCard label="Grasas" value={round1(totals.fat)} unit="g" />
          </div>

          <p className="muted" style={{ marginTop: 12 }}>
            {goal === null ? (
              <>
                Define tu objetivo diario en <Link to="/nutricion">Nutrición</Link>.
              </>
            ) : entries.length === 0 ? (
              "Aún no has registrado comidas hoy."
            ) : (
              `${entries.length} alimento(s) registrado(s) hoy.`
            )}
          </p>
        </section>

        <section className="card">
          <h2>Entrenamiento</h2>
          <ProgressBar value={0} max={0} label="Series completadas" />
          <p className="muted" style={{ marginTop: 12 }}>
            Aún no tienes una rutina creada.
          </p>
        </section>
      </div>

      <div className="quick-links">
        <Link to="/nutricion" className="btn">
          <Utensils size={18} /> Registrar comida
        </Link>
        <Link to="/entrenamiento" className="btn btn-secondary">
          <Dumbbell size={18} /> Entrenamiento
        </Link>
        <Link to="/historial" className="btn btn-secondary">
          <History size={18} /> Historial
        </Link>
      </div>
    </>
  );
}