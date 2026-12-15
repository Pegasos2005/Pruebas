import { Injectable, signal } from '@angular/core';
import { Patient } from '../models/patient';
import { aIso, IDIOMA, sumarDias } from '../shared/week';
import { crearEjemplos } from './example-patients';

const CLAVE = 'svenskareapp.patients';

/**
 * Único acceso a los pacientes. Ahora se guardan en el navegador;
 * con un backend, este servicio llamará a la API.
 */
@Injectable({ providedIn: 'root' })
export class PatientsStore {
  private readonly pacientes = signal<Patient[]>(this.leer());

  buscar(id: string): Patient | undefined {
    return this.pacientes().find((paciente) => paciente.id === id);
  }

  /** Pacientes alojados algún día de la semana que empieza en `inicio`, por empresa y nombre. */
  enSemana(inicio: Date): Patient[] {
    const desde = aIso(inicio);
    const hasta = aIso(sumarDias(inicio, 6));
    return this.pacientes()
      .filter((p) => p.fechaEntrada <= hasta && p.fechaSalida >= desde)
      .sort(
        (a, b) =>
          a.company.localeCompare(b.company, IDIOMA) ||
          a.nombre.localeCompare(b.nombre, IDIOMA) ||
          a.apellido.localeCompare(b.apellido, IDIOMA),
      );
  }

  /** Crea el paciente o, si su `id` ya existe, lo sustituye. */
  guardar(paciente: Patient): void {
    const existe = this.buscar(paciente.id) !== undefined;
    this.escribir(
      existe
        ? this.pacientes().map((p) => (p.id === paciente.id ? paciente : p))
        : [...this.pacientes(), paciente],
    );
  }

  borrar(id: string): void {
    this.escribir(this.pacientes().filter((paciente) => paciente.id !== id));
  }

  private escribir(pacientes: Patient[]): void {
    localStorage.setItem(CLAVE, JSON.stringify(pacientes));
    this.pacientes.set(pacientes);
  }

  private leer(): Patient[] {
    try {
      const guardado: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
      return Array.isArray(guardado) ? guardado : crearEjemplos();
    } catch {
      return crearEjemplos();
    }
  }
}
