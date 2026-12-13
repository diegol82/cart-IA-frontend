"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { QRCodeCanvas } from "qrcode.react";

type Props = {
  restaurante: string; // slug del restaurante
  sucursal: string; // slug de la sucursal
  urlBase: string; // dominio público; vacío = usar el del navegador
};

// Lee el origen del navegador (http://localhost:3000, http://192.168...)
// sin romper la hidratación: en el servidor devuelve "".
const sinSuscripcion = () => () => {};
const origenDelNavegador = () => window.location.origin;
const origenEnServidor = () => "";

export default function QrSucursal({ restaurante, sucursal, urlBase }: Props) {
  const origen = useSyncExternalStore(
    sinSuscripcion,
    origenDelNavegador,
    origenEnServidor
  );
  const base = (urlBase || origen).replace(/\/$/, "");
  const url = base ? `${base}/menu/${restaurante}/${sucursal}` : "";
  const esLocal = /localhost|127\.0\.0\.1/.test(url);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copiado, setCopiado] = useState<"no" | "si" | "error">("no");

  const descargar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const enlace = document.createElement("a");
    enlace.href = canvas.toDataURL("image/png");
    enlace.download = `qr-${restaurante}-${sucursal}.png`;
    enlace.click();
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado("si");
    } catch {
      setCopiado("error");
    }
    setTimeout(() => setCopiado("no"), 2500);
  };

  const boton =
    "rounded-full px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14181F] disabled:opacity-40";

  return (
    <div className="space-y-5">
      <div className="mx-auto w-full max-w-72 rounded-xl border border-[#14181F]/20 bg-white p-2">
        {url ? (
          <QRCodeCanvas
            ref={canvasRef}
            value={url}
            size={1024}
            level="M"
            marginSize={2}
            fgColor="#14181F"
            bgColor="#FFFFFF"
            style={{ width: "100%", height: "auto" }}
          />
        ) : (
          <div className="aspect-square" />
        )}
      </div>

      <div>
        <p className="text-sm text-[#14181F]/70">Enlace de la carta</p>
        <p className="break-all font-medium">{url || "Generando…"}</p>
      </div>

      {esLocal && (
        <p className="rounded-lg border border-[#B5301E]/50 p-3 text-sm text-[#B5301E]">
          Este QR apunta a localhost y no funciona desde otros dispositivos. Para
          probarlo con tu celular, abrí esta página con la IP de tu red. En
          producción, definí la variable NEXT_PUBLIC_SITE_URL con tu dominio.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={descargar}
          disabled={!url}
          className={`${boton} bg-[#2B50E6] text-white`}
        >
          Descargar QR (PNG)
        </button>
        <button
          type="button"
          onClick={copiar}
          disabled={!url}
          className={`${boton} border border-[#14181F]/40`}
        >
          {copiado === "si"
            ? "Enlace copiado"
            : copiado === "error"
              ? "No se pudo copiar"
              : "Copiar enlace"}
        </button>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className={`${boton} border border-[#14181F]/40`}
          >
            Abrir carta
          </a>
        )}
      </div>
    </div>
  );
}
