import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Download, ShieldCheck, Upload } from "lucide-react";
import { exportData, importData, isPersistent, parseBackup, requestPersistentStorage } from "../storage/backup";
import { toDateKey } from "../utils/date";

export default function Settings() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [persistent, setPersistent] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    isPersistent().then(setPersistent);
  }, []);

  async function handleExport() {
    setError("");
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `xfit-respaldo-${toDateKey()}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setMessage(
        `Respaldo exportado: ${data.foodEntries.length} alimentos, ${data.routines.length} rutinas, ${data.workouts.length} entrenamientos.`,
      );
    } catch {
      setError("No se pudo exportar el respaldo.");
    }
  }

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setMessage("");

    try {
      const backup = parseBackup(await file.text());
      const ok = window.confirm(
        `Este respaldo contiene ${backup.foodEntries.length} alimentos, ${backup.routines.length} rutinas y ${backup.workouts.length} entrenamientos.\n\nSe REEMPLAZARÁN todos los datos actuales de XFit. ¿Continuar?`,
      );
      if (!ok) return;
      await importData(backup);
      setMessage("Respaldo importado correctamente.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo importar el respaldo.");
    }
  }

  async function handlePersist() {
    setPersistent(await requestPersistentStorage());
  }

  return (
    <>
      <h1 className="screen-title">Ajustes</h1>
      <p className="screen-subtitle">Respaldo y protección de tus datos.</p>

      <section className="card">
        <h2>Almacenamiento</h2>
        <p className="muted">
          Tus datos se guardan solo en este navegador. Si borras los datos del sitio o cambias de equipo, se pierden
          salvo que tengas un respaldo.
        </p>
        <p style={{ marginTop: 12 }}>
          <ShieldCheck size={16} style={{ verticalAlign: "-3px" }} />{" "}
          {persistent === null
            ? "Comprobando…"
            : persistent
              ? "Almacenamiento persistente activado."
              : "Almacenamiento persistente no activado: el navegador podría borrar los datos si falta espacio."}
        </p>
        {persistent === false && (
          <button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={handlePersist}>
            Solicitar almacenamiento persistente
          </button>
        )}
        <p className="muted" style={{ marginTop: 8, fontSize: "0.85rem" }}>
          El navegador puede rechazar la solicitud; la decide él, no XFit.
        </p>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <h2>Respaldo</h2>
        <p className="muted">
          Exporta todas tus comidas, rutinas y entrenamientos a un archivo. Importar reemplaza los datos actuales.
        </p>
        <div className="form-actions">
          <button className="btn" onClick={handleExport}>
            <Download size={18} /> Exportar respaldo
          </button>
          <button className="btn btn-secondary" onClick={() => fileInput.current?.click()}>
            <Upload size={18} /> Importar respaldo
          </button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={handleImport} />
        </div>
        {message && <p style={{ marginTop: 12, color: "#4ade80" }}>{message}</p>}
        {error && <p className="error">{error}</p>}
      </section>
    </>
  );
}