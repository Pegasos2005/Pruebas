import { Patient } from '../models/patient';

export type Clave = Exclude<keyof Patient, 'id'>;

export interface Campo {
  clave: Clave;
  etiqueta: string;
  tipo: 'text' | 'tel' | 'email' | 'fecha' | 'precio' | 'company' | 'notas';
  obligatorio?: boolean;
  ejemplo?: string;
  sugerencias?: string[];
}

export interface Seccion {
  titulo: string;
  campos: Campo[];
}

export const MAX_NOTAS = 500;

// prettier-ignore
export const SECCIONES: Seccion[] = [
  {
    titulo: 'Datos personales',
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'text', obligatorio: true },
      { clave: 'apellido', etiqueta: 'Apellido', tipo: 'text', obligatorio: true },
      { clave: 'dni', etiqueta: 'DNI sueco', tipo: 'text', obligatorio: true, ejemplo: 'AAAAMMDD-XXXX' },
      { clave: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
      { clave: 'mail', etiqueta: 'Mail', tipo: 'email' },
      { clave: 'alergias', etiqueta: 'Alergias', tipo: 'text' },
    ],
  },
  {
    titulo: 'Estancia',
    campos: [
      { clave: 'fechaEntrada', etiqueta: 'Fecha de entrada', tipo: 'fecha', obligatorio: true },
      { clave: 'fechaSalida', etiqueta: 'Fecha de salida', tipo: 'fecha', obligatorio: true },
      {
        clave: 'programa', etiqueta: 'Programa', tipo: 'text',
        sugerencias: ['Recuperación de vitamina D', 'Desestrés', 'Lesión lumbar'],
      },
      { clave: 'hotel', etiqueta: 'Hotel', tipo: 'text' },
    ],
  },
  {
    titulo: 'Empresa',
    campos: [
      { clave: 'company', etiqueta: 'Empresa', tipo: 'company', obligatorio: true },
      { clave: 'correoJefe', etiqueta: 'Correo del jefe', tipo: 'email' },
      { clave: 'telefonoJefe', etiqueta: 'Teléfono del jefe', tipo: 'tel' },
    ],
  },
  {
    titulo: 'Familiar',
    campos: [
      { clave: 'nombreFamiliar', etiqueta: 'Nombre del familiar', tipo: 'text' },
      { clave: 'telefonoFamiliar', etiqueta: 'Teléfono del familiar', tipo: 'tel' },
    ],
  },
  {
    titulo: 'Ficha médica',
    campos: [
      { clave: 'nombreMedico', etiqueta: 'Nombre del médico', tipo: 'text' },
      { clave: 'numeroMedico', etiqueta: 'Número médico', tipo: 'text' },
      { clave: 'codigoMedico', etiqueta: 'Código médico', tipo: 'text', ejemplo: 'XXXXXX' },
      { clave: 'fechaAprobacionPsicologo', etiqueta: 'Aprobación del psicólogo', tipo: 'fecha' },
      { clave: 'fechaAprobacionFisio', etiqueta: 'Aprobación del fisioterapeuta', tipo: 'fecha' },
    ],
  },
  {
    titulo: 'Facturación',
    campos: [
      { clave: 'precio', etiqueta: 'Precio (SEK)', tipo: 'precio' },
      { clave: 'numeroFactura', etiqueta: 'Número de factura', tipo: 'text' },
    ],
  },
  {
    titulo: 'Notas',
    campos: [{ clave: 'notas', etiqueta: 'Notas', tipo: 'notas' }],
  },
];

export const CAMPOS = SECCIONES.flatMap((seccion) => seccion.campos);
