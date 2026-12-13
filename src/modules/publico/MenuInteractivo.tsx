"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Etiqueta, Sucursal } from "@/modules/catalogo/types";
import { ETIQUETAS, ETIQUETAS_ORDENADAS } from "@/modules/catalogo/etiquetas";

const formatoPrecio = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

// Para que "milanesa" encuentre "Milanesa" y "noquis" encuentre "Ñoquis".
const normalizar = (texto: string) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const foco =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B50E6]";

export default function MenuInteractivo({ menu }: { menu: Sucursal }) {
  const [busqueda, setBusqueda] = useState("");
  const [filtros, setFiltros] = useState<Etiqueta[]>([]);
  const [activa, setActiva] = useState<string | null>(null);
  const listaCategorias = useRef<HTMLUListElement>(null);

  const alternarFiltro = (etiqueta: Etiqueta) =>
    setFiltros((actuales) =>
      actuales.includes(etiqueta)
        ? actuales.filter((e) => e !== etiqueta)
        : [...actuales, etiqueta]
    );

  const quitarFiltros = () => {
    setBusqueda("");
    setFiltros([]);
  };

  const categorias = useMemo(() => {
    const consulta = normalizar(busqueda.trim());

    return menu.categorias
      .map((categoria) => ({
        ...categoria,
        platos: categoria.platos.filter(
          (plato) =>
            plato.estado !== "oculto" &&
            filtros.every((f) => plato.etiquetas.includes(f)) &&
            (consulta === "" ||
              normalizar(`${plato.nombre} ${plato.descripcion}`).includes(consulta))
        ),
      }))
      .filter((categoria) => categoria.platos.length > 0);
  }, [menu.categorias, busqueda, filtros]);

  const categoriaActual = categorias.some((c) => c.id === activa)
    ? activa
    : (categorias[0]?.id ?? null);

  // Detecta qué categoría está en pantalla mientras la persona se desplaza.
  useEffect(() => {
    const secciones = categorias
      .map((c) => document.getElementById(`cat-${c.id}`))
      .filter((s): s is HTMLElement => s !== null);
    if (secciones.length === 0) return;

    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.find((e) => e.isIntersecting);
        if (visible) setActiva(visible.target.id.replace("cat-", ""));
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );
    secciones.forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, [categorias]);

  // Mantiene visible la categoría activa en la barra horizontal.
  useEffect(() => {
    const lista = listaCategorias.current;
    if (!lista || !categoriaActual) return;
    const item = lista.querySelector<HTMLElement>(`[data-categoria="${categoriaActual}"]`);
    if (!item) return;
    const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lista.scrollTo({
      left: item.offsetLeft - (lista.clientWidth - item.clientWidth) / 2,
      behavior: reducirMovimiento ? "auto" : "smooth",
    });
  }, [categoriaActual]);

  return (
    <>
      <div className="mx-auto max-w-xl space-y-3 px-5 py-5">
        <div className="relative">
          <label htmlFor="buscador" className="sr-only">
            Buscar un plato
          </label>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-[#14181F]/50"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="buscador"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar un plato"
            className="w-full rounded-xl bg-[#F2F3F5] py-3 pl-11 pr-4 text-base outline-none placeholder:text-[#14181F]/60 focus-visible:ring-2 focus-visible:ring-[#2B50E6]"
          />
        </div>

        <ul className="flex flex-wrap gap-2" aria-label="Filtrar por tipo de plato">
          {ETIQUETAS_ORDENADAS.map((etiqueta) => {
            const activo = filtros.includes(etiqueta);
            return (
              <li key={etiqueta}>
                <button
                  type="button"
                  aria-pressed={activo}
                  onClick={() => alternarFiltro(etiqueta)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${foco} ${
                    activo ? "bg-[#2B50E6] text-white" : "bg-[#F2F3F5] text-[#14181F]"
                  }`}
                >
                  {ETIQUETAS[etiqueta]}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {categorias.length > 0 && (
        <nav
          aria-label="Categorías"
          className="sticky top-0 z-10 border-b border-[#14181F]/10 bg-white/95 backdrop-blur"
        >
          <ul
            ref={listaCategorias}
            className="relative mx-auto flex max-w-xl gap-6 overflow-x-auto px-5"
          >
            {categorias.map((categoria) => {
              const esActiva = categoria.id === categoriaActual;
              return (
                <li key={categoria.id} data-categoria={categoria.id} className="shrink-0">
                  <a
                    href={`#cat-${categoria.id}`}
                    aria-current={esActiva ? "true" : undefined}
                    className={`block border-b-2 py-3 text-sm font-semibold ${foco} ${
                      esActiva
                        ? "border-[#2B50E6] text-[#14181F]"
                        : "border-transparent text-[#14181F]/60"
                    }`}
                  >
                    {categoria.nombre}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="mx-auto max-w-xl px-5 pb-20">
        {categorias.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-semibold">No hay platos con esa búsqueda.</p>
            <p className="mt-1 text-sm text-[#14181F]/65">
              Probá con otro nombre o quitá los filtros.
            </p>
            <button
              type="button"
              onClick={quitarFiltros}
              className={`mt-5 rounded-full bg-[#2B50E6] px-5 py-2.5 text-sm font-semibold text-white ${foco}`}
            >
              Quitar filtros
            </button>
          </div>
        ) : (
          categorias.map((categoria) => (
            <section
              key={categoria.id}
              id={`cat-${categoria.id}`}
              className="scroll-mt-14 pt-8"
            >
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
                {categoria.nombre}
              </h2>

              <ul className="mt-2 divide-y divide-[#14181F]/10">
                {categoria.platos.map((plato) => {
                  const sinStock = plato.estado === "sin_stock";
                  return (
                    <li
                      key={plato.id}
                      className={`flex items-start justify-between gap-4 py-4 ${sinStock ? "text-[#14181F]/45" : ""}`}
                    >
                      <div className="min-w-0">
                        <h3 className="text-[17px] font-semibold leading-snug">{plato.nombre}</h3>
                        <p
                          className={`mt-1 max-w-[60ch] text-[15px] leading-snug ${
                            sinStock ? "text-[#14181F]/45" : "text-[#14181F]/65"
                          }`}
                        >
                          {plato.descripcion}
                        </p>

                        {(sinStock || plato.etiquetas.length > 0) && (
                          <ul className="mt-2.5 flex flex-wrap gap-1.5">
                            {sinStock && (
                              <li className="rounded-md bg-[#FDECEA] px-2 py-0.5 text-xs font-semibold text-[#B42318]">
                                Sin stock
                              </li>
                            )}
                            {plato.etiquetas.map((etiqueta) => (
                              <li
                                key={etiqueta}
                                className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                                  etiqueta === "picante"
                                    ? "bg-[#FDECEA] text-[#B42318]"
                                    : "bg-[#F2F3F5] text-[#14181F]/75"
                                }`}
                              >
                                {ETIQUETAS[etiqueta]}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <p className="shrink-0 text-[17px] font-semibold tabular-nums">
                        {formatoPrecio.format(plato.precio)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </>
  );
}
