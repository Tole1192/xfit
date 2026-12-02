import { NavLink, Outlet } from "react-router-dom";
import { Dumbbell, History, LayoutDashboard, Settings, Utensils } from "lucide-react";

const links = [
  { to: "/", label: "Inicio", icon: LayoutDashboard },
  { to: "/nutricion", label: "Nutrición", icon: Utensils },
  { to: "/entrenamiento", label: "Entreno", icon: Dumbbell },
  { to: "/historial", label: "Historial", icon: History },
  { to: "/ajustes", label: "Ajustes", icon: Settings },
];

export default function AppLayout() {
  return (
    <div className="app">
      <nav className="nav">
        <div className="nav-logo">
          X<span>Fit</span>
        </div>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}