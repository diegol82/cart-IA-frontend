import type { DiaSemana, HorarioDia, Sucursal } from "./types";

const MIN_DIA = 24 * 60;
const MIN_SEMANA = 7 * MIN_DIA;

const NOMBRES_DIA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const DIA_POR_ABREVIATURA: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

export interface EstadoOperativo {
  abierto: boolean;
  mensaje: string;
}

const aMinutos = (hora: string) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};

// Día de la semana y minutos transcurridos del día en la zona horaria de la sucursal.
function ahoraEnZona(fecha: Date, zona: string) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: zona,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(fecha);
  const valor = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? "0";

  return {
    dia: DIA_POR_ABREVIATURA[valor("weekday")] ?? 0,
    minutos: Number(valor("hour")) * 60 + Number(valor("minute")),
  };
}

// Convierte los tramos en intervalos medidos en minutos desde el domingo 00:00.
function intervalos(horarios: HorarioDia[]) {
  return horarios.flatMap((h) =>
    h.tramos.map((t) => {
      const inicio = h.dia * MIN_DIA + aMinutos(t.abre);
      let duracion = aMinutos(t.cierra) - aMinutos(t.abre);
      if (duracion <= 0) duracion += MIN_DIA; // cruza la medianoche
      return { inicio, fin: inicio + duracion, abre: t.abre, cierra: t.cierra };
    })
  );
}

export function estadoOperativo(
  sucursal: Pick<Sucursal, "horarios" | "zonaHoraria" | "cerradaTemporalmente">,
  fecha: Date = new Date()
): EstadoOperativo {
  if (sucursal.cerradaTemporalmente) {
    return { abierto: false, mensaje: "Cerrado temporalmente" };
  }

  const lista = intervalos(sucursal.horarios);
  if (lista.length === 0) {
    return { abierto: false, mensaje: "Horario no disponible" };
  }

  const { dia, minutos } = ahoraEnZona(fecha, sucursal.zonaHoraria);
  const ahora = dia * MIN_DIA + minutos;

  // ¿Está dentro de algún tramo? Se prueba también "ahora + una semana"
  // para los tramos que empiezan el sábado y terminan el domingo.
  for (const i of lista) {
    for (const extra of [0, MIN_SEMANA]) {
      const t = ahora + extra;
      if (t >= i.inicio && t < i.fin) {
        return { abierto: true, mensaje: `Abierto ahora, cierra a las ${i.cierra}` };
      }
    }
  }

  // Si está cerrado, busca la próxima apertura.
  let proxima: { delta: number; abre: string } | null = null;
  for (const i of lista) {
    const delta = (i.inicio - ahora + MIN_SEMANA) % MIN_SEMANA;
    if (delta > 0 && (!proxima || delta < proxima.delta)) {
      proxima = { delta, abre: i.abre };
    }
  }
  if (!proxima) return { abierto: false, mensaje: "Cerrado" };

  const diaDestino = Math.floor((ahora + proxima.delta) / MIN_DIA);
  const diferencia = diaDestino - dia;
  const cuando =
    diferencia === 0 ? "hoy" : diferencia === 1 ? "mañana" : `el ${NOMBRES_DIA[diaDestino % 7]}`;

  return { abierto: false, mensaje: `Cerrado ahora, abre ${cuando} a las ${proxima.abre}` };
}

// Horarios listos para mostrar, de lunes a domingo.
export function horariosSemana(horarios: HorarioDia[]) {
  return ([1, 2, 3, 4, 5, 6, 0] as DiaSemana[]).map((dia) => {
    const tramos = horarios.find((h) => h.dia === dia)?.tramos ?? [];
    const nombre = NOMBRES_DIA[dia];
    return {
      dia: nombre.charAt(0).toUpperCase() + nombre.slice(1),
      texto: tramos.length
        ? tramos.map((t) => `${t.abre} a ${t.cierra}`).join(" y ")
        : "Cerrado",
    };
  });
}
