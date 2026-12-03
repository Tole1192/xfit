import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, ImagePlus, X } from "lucide-react";
import { isValidBarcode } from "../nutrition/barcode";
import { getScanner, type Scanner } from "../nutrition/barcodeScanner";

type Props = {
  onDetected: (code: string) => void;
  onClose: () => void;
};

function cameraErrorMessage(err: unknown): string {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Permiso de cámara denegado. Permítelo desde el candado junto a la dirección y vuelve a intentar.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No se encontró ninguna cámara. Puedes escanear desde una foto.";
  }
  if (name === "NotReadableError") {
    return "La cámara está siendo usada por otra aplicación.";
  }
  return "No se pudo iniciar la cámara.";
}

export default function BarcodeScanner({ onDetected, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Al cerrar el componente se libera la cámara
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function stopCamera() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  }

  async function startCamera() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Este navegador no permite usar la cámara aquí (requiere localhost o HTTPS). Usa el modo foto.");
      return;
    }

    setBusy(true);
    let scanner: Scanner;
    try {
      scanner = await getScanner();
    } catch {
      setBusy(false);
      setError("No se pudo cargar el lector de códigos. Revisa que exista public/zxing_reader.wasm.");
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
    } catch (err) {
      setBusy(false);
      setError(cameraErrorMessage(err));
      return;
    }

    const video = videoRef.current;
    if (!video) {
      stream.getTracks().forEach((t) => t.stop());
      setBusy(false);
      return;
    }

    streamRef.current = stream;
    video.srcObject = stream;
    try {
      await video.play();
    } catch {
      // el navegador puede interrumpir play(); el video se reintenta solo
    }
    setBusy(false);
    setActive(true);

    const tick = async () => {
      if (streamRef.current !== stream) return;
      try {
        if (video.readyState >= 2) {
          const found = await scanner.detect(video);
          const code = found.map((f) => f.rawValue).find(isValidBarcode);
          if (code) {
            stopCamera();
            onDetected(code);
            return;
          }
        }
      } catch {
        // fotograma sin lectura: se reintenta
      }
      timerRef.current = window.setTimeout(tick, 250);
    };
    void tick();
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setBusy(true);
    try {
      const scanner = await getScanner();
      const bitmap = await createImageBitmap(file);
      const found = await scanner.detect(bitmap);
      bitmap.close();
      const code = found.map((f) => f.rawValue).find(isValidBarcode);
      if (code) {
        onDetected(code);
      } else {
        setError("No pude leer un código en la foto. Acércate, enfoca y evita reflejos.");
      }
    } catch {
      setError("No se pudo leer la imagen. Revisa que exista public/zxing_reader.wasm.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="scanner">
      <video ref={videoRef} className={active ? "scanner-video" : "scanner-video hidden"} playsInline muted />
      {active && (
        <p className="muted" style={{ marginTop: 8 }}>
          Apunta al código a unos 10–20 cm y con buena luz. Se leerá solo.
        </p>
      )}

      <div className="form-actions">
        {active ? (
          <button className="btn btn-secondary" type="button" onClick={stopCamera}>
            Detener cámara
          </button>
        ) : (
          <button className="btn" type="button" onClick={startCamera} disabled={busy}>
            <Camera size={18} /> Usar cámara
          </button>
        )}
        <button className="btn btn-secondary" type="button" onClick={() => fileInput.current?.click()} disabled={busy}>
          <ImagePlus size={18} /> Escanear desde foto
        </button>
        <button className="btn btn-secondary" type="button" onClick={onClose}>
          <X size={18} /> Cerrar
        </button>
        <input ref={fileInput} type="file" accept="image/*" capture="environment" hidden onChange={handleFile} />
      </div>

      {busy && <p className="muted">Procesando…</p>}
      {error && <p className="error">{error}</p>}
      <p className="source-note">La imagen se analiza en tu dispositivo y no se envía a ningún servidor.</p>
    </div>
  );
}