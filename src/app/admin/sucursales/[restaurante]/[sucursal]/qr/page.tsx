import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerMenuPublico } from "@/modules/catalogo/mock-data";
import QrSucursal from "@/modules/qr/QrSucursal";

type Props = {
  params: Promise<{ restaurante: string; sucursal: string }>;
};

export const metadata: Metadata = { title: "Código QR de la sucursal" };

export default async function QrPage({ params }: Props) {
  const { restaurante, sucursal } = await params;
  const menu = await obtenerMenuPublico(restaurante, sucursal);

  if (!menu) notFound();

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-10">
      <Link href="/admin/sucursales" className="text-sm underline underline-offset-4">
        Volver a sucursales
      </Link>

      <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl font-extrabold leading-none tracking-tight">
        Código QR
      </h1>
      <p className="mb-8 mt-2 text-[#14181F]/70">
        {menu.restaurante.nombre}, {menu.nombre}
      </p>

      <QrSucursal
        restaurante={menu.restaurante.slug}
        sucursal={menu.slug}
        urlBase={process.env.NEXT_PUBLIC_SITE_URL ?? ""}
      />
    </main>
  );
}
