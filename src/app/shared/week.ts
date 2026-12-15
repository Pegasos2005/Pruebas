/** Las reservas van por semanas que empiezan en miércoles y acaban el martes siguiente. */
const MIERCOLES = 3;
export const IDIOMA = 'es';

export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias);
}

/** Miércoles con el que empieza la semana de reserva de `fecha`. */
export function inicioSemana(fecha: Date): Date {
  return sumarDias(fecha, -((fecha.getDay() - MIERCOLES + 7) % 7));
}

/** Fecha local como `YYYY-MM-DD` (sin pasar por UTC, que podría cambiar el día). */
export function aIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** Lee `YYYY-MM-DD`; devuelve `null` si no es una fecha real. */
export function desdeIso(texto: string | undefined): Date | null {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto ?? '');
  if (!partes) {
    return null;
  }
  const fecha = new Date(+partes[1], +partes[2] - 1, +partes[3]);
  return aIso(fecha) === texto ? fecha : null;
}

const DIA_Y_MES = new Intl.DateTimeFormat(IDIOMA, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/** Por ejemplo: «miércoles, 16 de diciembre – martes, 22 de diciembre». */
export function textoSemana(inicio: Date): string {
  return `${DIA_Y_MES.format(inicio)} – ${DIA_Y_MES.format(sumarDias(inicio, 6))}`;
}
