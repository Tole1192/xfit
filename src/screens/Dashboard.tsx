import { Link } from "react-router-dom";
import { Dumbbell, History, Utensils } from "lucide-react";

export default function Dashboard() {
  return (
    <>
      <h1 className="screen-title">Hoy</h1>
      <p className="screen-subtitle">Resumen de tu alimentación y entrenamiento.</p>

      <div className="grid">
        <section className="card">
          <h2>Nutrición</h2>
          <p className="muted">Aún no has registrado comidas hoy.</p>
        </section>

        <section className="card">
          <h2>Entrenamiento</h2>
          <p className="muted">Aún no tienes una rutina creada.</p>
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