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
    titulo: 'Personuppgifter',
    campos: [
      { clave: 'nombre', etiqueta: 'Förnamn', tipo: 'text', obligatorio: true },
      { clave: 'apellido', etiqueta: 'Efternamn', tipo: 'text', obligatorio: true },
      { clave: 'dni', etiqueta: 'Personnummer', tipo: 'text', obligatorio: true, ejemplo: 'ÅÅÅÅMMDD-XXXX' },
      { clave: 'telefono', etiqueta: 'Telefon', tipo: 'tel' },
      { clave: 'mail', etiqueta: 'E-post', tipo: 'email' },
      { clave: 'alergias', etiqueta: 'Allergier', tipo: 'text' },
    ],
  },
  {
    titulo: 'Vistelse',
    campos: [
      { clave: 'fechaEntrada', etiqueta: 'Ankomstdatum', tipo: 'fecha', obligatorio: true },
      { clave: 'fechaSalida', etiqueta: 'Avresedatum', tipo: 'fecha', obligatorio: true },
      {
        clave: 'programa', etiqueta: 'Program', tipo: 'text',
        sugerencias: ['D-vitaminbehandling', 'Stresshantering', 'Ländryggsbesvär'],
      },
      { clave: 'hotel', etiqueta: 'Hotell', tipo: 'text' },
    ],
  },
  {
    titulo: 'Företag',
    campos: [
      { clave: 'company', etiqueta: 'Företag', tipo: 'company', obligatorio: true },
      { clave: 'correoJefe', etiqueta: 'Chefens e-post', tipo: 'email' },
      { clave: 'telefonoJefe', etiqueta: 'Chefens telefon', tipo: 'tel' },
    ],
  },
  {
    titulo: 'Anhörig',
    campos: [
      { clave: 'nombreFamiliar', etiqueta: 'Anhörigs namn', tipo: 'text' },
      { clave: 'telefonoFamiliar', etiqueta: 'Anhörigs telefon', tipo: 'tel' },
    ],
  },
  {
    titulo: 'Medicinska uppgifter',
    campos: [
      { clave: 'nombreMedico', etiqueta: 'Läkarens namn', tipo: 'text' },
      { clave: 'numeroMedico', etiqueta: 'Läkarnummer', tipo: 'text' },
      { clave: 'codigoMedico', etiqueta: 'Medicinsk kod', tipo: 'text', ejemplo: 'XXXXXX' },
      { clave: 'fechaAprobacionPsicologo', etiqueta: 'Godkänd av psykolog', tipo: 'fecha' },
      { clave: 'fechaAprobacionFisio', etiqueta: 'Godkänd av fysioterapeut', tipo: 'fecha' },
    ],
  },
  {
    titulo: 'Fakturering',
    campos: [
      { clave: 'precio', etiqueta: 'Pris (SEK)', tipo: 'precio' },
      { clave: 'numeroFactura', etiqueta: 'Fakturanummer', tipo: 'text' },
    ],
  },
  {
    titulo: 'Anteckningar',
    campos: [{ clave: 'notas', etiqueta: 'Anteckningar', tipo: 'notas' }],
  },
];

export const CAMPOS = SECCIONES.flatMap((seccion) => seccion.campos);
