import type { DiaSemana, HorarioDia, Sucursal, Tramo } from "./types";

// Arma los 7 días de la semana; los que no se indican quedan cerrados.
const semana = (porDia: Partial<Record<DiaSemana, Tramo[]>>): HorarioDia[] =>
  ([0, 1, 2, 3, 4, 5, 6] as DiaSemana[]).map((dia) => ({
    dia,
    tramos: porDia[dia] ?? [],
  }));

const almuerzo: Tramo = { abre: "12:00", cierra: "15:30" };
const cena: Tramo = { abre: "19:30", cierra: "23:30" };
const cenaTarde: Tramo = { abre: "19:30", cierra: "01:00" };

const sucursales: Sucursal[] = [
  {
    slug: "centro",
    nombre: "Sucursal Centro",
    zonaHoraria: "America/Argentina/Cordoba",
    horarios: semana({
      0: [{ abre: "12:00", cierra: "16:00" }],
      1: [almuerzo, cena],
      2: [almuerzo, cena],
      3: [almuerzo, cena],
      4: [almuerzo, cena],
      5: [almuerzo, cenaTarde],
      6: [almuerzo, cenaTarde],
    }),
    restaurante: { slug: "la-parrilla", nombre: "La Parrilla" },
    categorias: [
      {
        id: "entradas",
        nombre: "Entradas",
        platos: [
          { id: "p1", nombre: "Provoleta", descripcion: "Queso provolone a la parrilla con orégano y tomate", precio: 6500, etiquetas: ["vegetariano", "sin_tacc"], estado: "disponible" },
          { id: "p2", nombre: "Empanadas (x3)", descripcion: "Carne cortada a cuchillo, con ají molido", precio: 7200, etiquetas: ["picante"], estado: "sin_stock" },
          { id: "p3", nombre: "Provoleta con hongos", descripcion: "Plato de temporada", precio: 8100, etiquetas: ["vegetariano"], estado: "oculto" },
        ],
      },
      {
        id: "principales",
        nombre: "Platos principales",
        platos: [
          { id: "p4", nombre: "Bife de chorizo", descripcion: "400 g, con papas rústicas", precio: 18900, etiquetas: ["sin_tacc"], estado: "disponible" },
          { id: "p5", nombre: "Ensalada completa", descripcion: "Hojas verdes, palta, tomate y semillas", precio: 9800, etiquetas: ["vegano", "sin_tacc"], estado: "disponible" },
          { id: "p6", nombre: "Milanesa napolitana", descripcion: "Con jamón, salsa de tomate y muzzarella, con papas fritas", precio: 14500, etiquetas: [], estado: "disponible" },
        ],
      },
      {
        id: "postres",
        nombre: "Postres",
        platos: [
          { id: "p7", nombre: "Flan casero", descripcion: "Con dulce de leche y crema", precio: 5400, etiquetas: ["vegetariano"], estado: "disponible" },
          { id: "p8", nombre: "Ensalada de frutas", descripcion: "Frutas de estación", precio: 4800, etiquetas: ["vegano", "sin_tacc"], estado: "disponible" },
        ],
      },
    ],
  },
  {
    slug: "palermo",
    nombre: "Sucursal Palermo",
    zonaHoraria: "America/Argentina/Buenos_Aires",
    cerradaTemporalmente: true,
    horarios: semana({
      2: [{ abre: "19:00", cierra: "23:30" }],
      3: [{ abre: "19:00", cierra: "23:30" }],
      4: [{ abre: "19:00", cierra: "23:30" }],
      5: [{ abre: "19:00", cierra: "23:30" }],
      6: [{ abre: "19:00", cierra: "23:30" }],
      0: [{ abre: "19:00", cierra: "23:30" }],
    }),
    restaurante: { slug: "la-parrilla", nombre: "La Parrilla" },
    categorias: [
      {
        id: "principales",
        nombre: "Platos principales",
        platos: [
          { id: "q1", nombre: "Bife de chorizo", descripcion: "400 g, con papas rústicas", precio: 21500, etiquetas: ["sin_tacc"], estado: "disponible" },
          { id: "q2", nombre: "Ñoquis con salsa picante", descripcion: "Ñoquis de papa con salsa de tomate y ají", precio: 12800, etiquetas: ["vegetariano", "picante"], estado: "disponible" },
        ],
      },
    ],
  },
];

// Simula la futura llamada a la API pública.
// Cuando exista el backend, solo hay que cambiar el cuerpo de esta función.
export async function obtenerMenuPublico(
  restaurante: string,
  sucursal: string
): Promise<Sucursal | null> {
  return (
    sucursales.find(
      (s) => s.restaurante.slug === restaurante && s.slug === sucursal
    ) ?? null
  );
}

// Lista todas las sucursales (para el panel de administración).
export async function listarSucursales(): Promise<Sucursal[]> {
  return sucursales;
}
