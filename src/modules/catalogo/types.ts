export type EstadoPlato = "disponible" | "sin_stock" | "oculto";
export type Etiqueta = "sin_tacc" | "vegano" | "vegetariano" | "picante";

export interface Plato {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  etiquetas: Etiqueta[];
  estado: EstadoPlato;
}

export interface Categoria {
  id: string;
  nombre: string;
  platos: Plato[];
}

// 0 = domingo, 1 = lunes, ... 6 = sábado
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6;

// Un tramo horario, en formato "HH:MM". Si cierra es menor o igual que abre,
// el tramo termina al día siguiente (por ejemplo, de 19:30 a 01:00).
export interface Tramo {
  abre: string;
  cierra: string;
}

export interface HorarioDia {
  dia: DiaSemana;
  tramos: Tramo[]; // vacío = cerrado todo el día
}

export interface Sucursal {
  slug: string;
  nombre: string;
  zonaHoraria: string; // por ejemplo "America/Argentina/Cordoba"
  horarios: HorarioDia[];
  cerradaTemporalmente?: boolean; // anula los horarios (vacaciones, refacciones)
  restaurante: { slug: string; nombre: string };
  categorias: Categoria[];
}
