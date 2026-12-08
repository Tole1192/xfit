import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import AppLayout from "./components/AppLayout";
import Dashboard from "./screens/Dashboard";
import Nutrition from "./screens/Nutrition";
import Training from "./screens/Training";
import WorkoutSession from "./screens/WorkoutSession";
import History from "./screens/History";
import Settings from "./screens/Settings";

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/nutricion" element={<Nutrition />} />
          <Route path="/entrenamiento" element={<Training />} />
          <Route path="/entrenamiento/:id" element={<WorkoutSession />} />
          <Route path="/historial" element={<History />} />
          <Route path="/ajustes" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}