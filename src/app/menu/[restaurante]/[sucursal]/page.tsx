import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { obtenerMenuPublico } from "@/modules/catalogo/mock-data";
import { estadoOperativo, horariosSemana } from "@/modules/catalogo/horarios";
import MenuInteractivo from "@/modules/publico/MenuInteractivo";

// La carta se guarda en caché y se regenera como máximo cada 60 segundos.
export const revalidate = 60;

type Props = {
  params: Promise<{ restaurante: string; sucursal: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { restaurante, sucursal } = await params;
  const menu = await obtenerMenuPublico(restaurante, sucursal);

  if (!menu) return { title: "Carta no encontrada" };

  return {
    title: `${menu.restaurante.nombre}, ${menu.nombre}`,
    description: `Carta de ${menu.restaurante.nombre} en ${menu.nombre}`,
  };
}

export default async function MenuPublicoPage({ params }: Props) {
  const { restaurante, sucursal } = await params;
  const menu = await obtenerMenuPublico(restaurante, sucursal);

  if (!menu) notFound();

  const estado = estadoOperativo(menu);

  return (
    <main className="mx-auto min-h-screen max-w-xl">
      <header className="px-5 pb-6 pt-10">
        <p className="text-sm text-[#1B2A2F]/70">{menu.nombre}</p>
        <h1 className="font-[family-name:var(--font-display)] text-5xl font-extrabold leading-none tracking-tight">
          {menu.restaurante.nombre}
        </h1>

        <p className="mt-4 flex items-center gap-2 text-sm font-medium">
          <span
            aria-hidden
            className={`size-2.5 shrink-0 rounded-full ${estado.abierto ? "bg-[#2F7D4F]" : "bg-[#B5301E]"}`}
          />
          {estado.mensaje}
        </p>

        <details className="mt-3 text-sm">
          <summary className="w-fit cursor-pointer underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A2F]">
            Ver horarios
          </summary>
          <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-y-1.5">
            {horariosSemana(menu.horarios).map(({ dia, texto }) => (
              <div key={dia} className="contents">
                <dt className="font-medium">{dia}</dt>
                <dd className="tabular-nums">{texto}</dd>
              </div>
            ))}
          </dl>
        </details>
      </header>

      <MenuInteractivo menu={menu} />
    </main>
  );
}
