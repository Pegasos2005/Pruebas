import { desdeIso } from './week';

/** `2026-12-16` → `16-12-2026`. */
export function isoATexto(iso: string): string {
  return iso.split('-').reverse().join('-');
}

/** `16-12-2026` → `2026-12-16`; `null` si no es una fecha real con ese formato. */
export function textoAIso(texto: string): string | null {
  const iso = texto.split('-').reverse().join('-');
  return desdeIso(iso) ? iso : null;
}

/** Personnummer `AAAAMMDD-XXXX`. En los números de coordinación, el día va con 60 de más. */
export function esPersonnummer(texto: string): boolean {
  const partes = /^(\d{4})(\d{2})(\d{2})-\d{4}$/.exec(texto);
  if (!partes) {
    return false;
  }
  const dia = +partes[3] > 60 ? +partes[3] - 60 : +partes[3];
  return desdeIso(`${partes[1]}-${partes[2]}-${String(dia).padStart(2, '0')}`) !== null;
}
