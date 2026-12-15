import { Injectable } from '@angular/core';
import { aIso, inicioSemana, sumarDias } from '../shared/week';

export interface Paciente {
  id: number;
  nombre: string;
  /** Miércoles de llegada, `YYYY-MM-DD`. */
  llegada: string;
  semanas: number;
}

/** Datos inventados: [nombre, semana de llegada respecto a la actual, semanas de estancia]. */
const EJEMPLOS: [string, number, number][] = [
  ['Astrid Ejemplo', -2, 3],
  ['Nils Ejemplo', -1, 2],
  ['Elsa Ejemplo', -1, 3],
  ['Lars Ejemplo', 0, 1],
  ['Maja Ejemplo', 0, 3],
  ['Oskar Ejemplo', 1, 1],
  ['Freja Ejemplo', 1, 3],
  ['Gustav Ejemplo', 2, 2],
  ['Linnea Ejemplo', 3, 1],
];

@Injectable({ providedIn: 'root' })
export class PatientsStore {
  private readonly pacientes: Paciente[] = EJEMPLOS.map(([nombre, desfase, semanas], i) => ({
    id: i + 1,
    nombre,
    llegada: aIso(sumarDias(inicioSemana(new Date()), desfase * 7)),
    semanas,
  }));

  /** Pacientes alojados en la semana que empieza el miércoles `inicio`. */
  enSemana(inicio: Date): (Paciente & { semanaActual: number })[] {
    return this.pacientes.flatMap((paciente) => {
      for (let n = 0; n < paciente.semanas; n++) {
        if (aIso(sumarDias(inicio, -7 * n)) === paciente.llegada) {
          return [{ ...paciente, semanaActual: n + 1 }];
        }
      }
      return [];
    });
  }
}
