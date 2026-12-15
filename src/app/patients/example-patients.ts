import { Patient } from '../models/patient';
import { aIso, inicioSemana, sumarDias } from '../shared/week';

type Ejemplo = Pick<
  Patient,
  'nombre' | 'apellido' | 'dni' | 'company' | 'programa' | 'hotel' | 'precio'
> & {
  /** Semana de llegada respecto a la actual. */
  desfase: number;
  semanas: number;
  psicologo: boolean;
  fisio: boolean;
};

// Personas inventadas. El número de serie 000 no se asigna nunca en Suecia,
// así que estos DNI no pueden coincidir con los de nadie.
// prettier-ignore
const EJEMPLOS: Ejemplo[] = [
  { nombre: 'Astrid', apellido: 'Exempel', dni: '19680412-0000', company: 'SoF', programa: 'Lesión lumbar', hotel: 'Hotel Ejemplo Sol', precio: 36000, desfase: -2, semanas: 3, psicologo: true, fisio: true },
  { nombre: 'Nils', apellido: 'Exempel', dni: '19751103-0000', company: 'PH', programa: 'Desestrés', hotel: 'Hotel Ejemplo Mar', precio: 24500, desfase: -1, semanas: 2, psicologo: true, fisio: true },
  { nombre: 'Elsa', apellido: 'Testsson', dni: '19820726-0000', company: 'Hjärta', programa: 'Salud cardiovascular', hotel: 'Hotel Ejemplo Sol', precio: 38000, desfase: -1, semanas: 3, psicologo: true, fisio: false },
  { nombre: 'Lars', apellido: 'Testsson', dni: '19590218-0000', company: 'Diabetes', programa: 'Diabetes tipo 2', hotel: 'Hotel Ejemplo Mar', precio: 12800, desfase: 0, semanas: 1, psicologo: false, fisio: true },
  { nombre: 'Maja', apellido: 'Provberg', dni: '19900930-0000', company: 'PH', programa: 'Recuperación de vitamina D', hotel: 'Hotel Ejemplo Sol', precio: null, desfase: 0, semanas: 3, psicologo: false, fisio: false },
  { nombre: 'Oskar', apellido: 'Provberg', dni: '19710514-0000', company: 'PSO', programa: 'Psoriasis', hotel: 'Hotel Ejemplo Mar', precio: 13200, desfase: 1, semanas: 1, psicologo: true, fisio: false },
  { nombre: 'Freja', apellido: 'Exempel', dni: '19860107-0000', company: 'RA', programa: 'Reumatismo', hotel: 'Hotel Ejemplo Sol', precio: 37500, desfase: 1, semanas: 3, psicologo: false, fisio: false },
  { nombre: 'Gustav', apellido: 'Testsson', dni: '19640822-0000', company: 'Sjukdan', programa: 'Desestrés', hotel: 'Hotel Ejemplo Mar', precio: 24000, desfase: 2, semanas: 2, psicologo: false, fisio: false },
];

/** Pacientes de muestra, colocados alrededor de la semana actual. */
export function crearEjemplos(): Patient[] {
  const actual = inicioSemana(new Date());
  return EJEMPLOS.map(({ desfase, semanas, psicologo, fisio, ...datos }, i) => {
    const entrada = sumarDias(actual, desfase * 7);
    return {
      ...datos,
      id: `ejemplo-${i + 1}`,
      telefono: '',
      mail: `${datos.nombre.toLowerCase()}@example.com`,
      alergias: '',
      fechaEntrada: aIso(entrada),
      fechaSalida: aIso(sumarDias(entrada, semanas * 7 - 1)),
      nombreFamiliar: '',
      telefonoFamiliar: '',
      correoJefe: '',
      telefonoJefe: '',
      nombreMedico: '',
      numeroMedico: '',
      codigoMedico: '',
      fechaAprobacionPsicologo: psicologo ? aIso(sumarDias(entrada, -14)) : '',
      fechaAprobacionFisio: fisio ? aIso(sumarDias(entrada, -10)) : '',
      numeroFactura: '',
      notas: '',
    };
  });
}
