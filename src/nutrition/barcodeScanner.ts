const FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e"] as const;

export type Scanner = {
  detect(source: ImageBitmapSource): Promise<{ rawValue: string }[]>;
};

type NativeDetector = {
  new (options?: { formats?: string[] }): Scanner;
  getSupportedFormats(): Promise<string[]>;
};

// Archivo copiado a /public: así no se descarga de ningún CDN
const WASM_URL = "/zxing_reader.wasm";

let scannerPromise: Promise<Scanner> | null = null;

async function createScanner(): Promise<Scanner> {
  const Native = (window as unknown as { BarcodeDetector?: NativeDetector }).BarcodeDetector;
  if (Native) {
    try {
      const supported = await Native.getSupportedFormats();
      const formats = FORMATS.filter((f) => supported.includes(f));
      if (formats.includes("ean_13")) return new Native({ formats });
    } catch {
      // el lector nativo no sirve en este equipo: se usa el de respaldo
    }
  }

  const { BarcodeDetector, setZXingModuleOverrides } = await import("barcode-detector/pure");
  setZXingModuleOverrides({
    locateFile: (path, prefix) => (path.endsWith(".wasm") ? WASM_URL : prefix + path),
  });
  return new BarcodeDetector({ formats: [...FORMATS] });
}

export function getScanner(): Promise<Scanner> {
  if (!scannerPromise) {
    scannerPromise = createScanner().catch((err) => {
      scannerPromise = null;
      throw err;
    });
  }
  return scannerPromise;
}