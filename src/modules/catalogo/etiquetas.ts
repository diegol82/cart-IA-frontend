import type { Etiqueta } from "./types";

export const ETIQUETAS: Record<Etiqueta, string> = {
  sin_tacc: "Sin TACC",
  vegano: "Vegano",
  vegetariano: "Vegetariano",
  picante: "Picante",
};

export const ETIQUETAS_ORDENADAS = Object.keys(ETIQUETAS) as Etiqueta[];
