import { Link } from "react-router-dom";
import { Dumbbell, History, Utensils } from "lucide-react";
import ProgressBar from "../components/ProgressBar";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  return (
    <>
      <h1 className="screen-title">Hoy</h1>
      <p className="screen-subtitle">Resumen de tu alimentación y entrenamiento.</p>

      <div className="grid">
        <section className="card">
          <h2>Nutrición</h2>
          <div className="grid">
            <StatCard label="Proteínas" value={0} unit="g" />
            <StatCard label="Carbohidratos" value={0} unit="g" />
            <StatCard label="Grasas" value={0} unit="g" />
          </div>
          <p className="muted" style={{ marginTop: 12 }}>
            Aún no has registrado comidas hoy. El objetivo diario se configura en la Fase 3.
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
          <Utensils size={18} /> Nutrición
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