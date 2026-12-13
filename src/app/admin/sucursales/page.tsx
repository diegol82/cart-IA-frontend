import type { Metadata } from "next";
import Link from "next/link";
import { listarSucursales } from "@/modules/catalogo/mock-data";

export const metadata: Metadata = { title: "Sucursales" };

export default async function SucursalesPage() {
  const sucursales = await listarSucursales();

  const enlace =
    "rounded-full border border-[#14181F]/40 px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14181F]";

  return (
    <main className="mx-auto min-h-screen max-w-xl px-5 py-10">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-none tracking-tight">
        Sucursales
      </h1>
      <p className="mb-8 mt-2 text-[#14181F]/70">
        Elegí una sucursal para ver su carta o generar su código QR.
      </p>

      <ul className="divide-y divide-[#14181F]/15 border-y border-[#14181F]/15">
        {sucursales.map((s) => {
          const ruta = `${s.restaurante.slug}/${s.slug}`;
          return (
            <li key={ruta} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="font-semibold">{s.restaurante.nombre}</p>
                <p className="text-sm text-[#14181F]/70">{s.nombre}</p>
              </div>
              <div className="flex gap-2">
                <Link href={`/menu/${ruta}`} className={enlace}>
                  Ver carta
                </Link>
                <Link href={`/admin/sucursales/${ruta}/qr`} className={enlace}>
                  Código QR
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
