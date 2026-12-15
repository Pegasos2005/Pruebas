/** Las fechas se guardan como `YYYY-MM-DD`; los datos opcionales sin rellenar, como `''`. */
export interface Patient {
  id: string;
  nombre: string;
  apellido: string;
  /** Personnummer sueco, `AAAAMMDD-XXXX`. */
  dni: string;
  telefono: string;
  mail: string;
  alergias: string;

  fechaEntrada: string;
  fechaSalida: string;
  programa: string;
  hotel: string;

  nombreFamiliar: string;
  telefonoFamiliar: string;

  /** Nombre de la `Company` asociada. */
  company: string;
  correoJefe: string;
  telefonoJefe: string;

  nombreMedico: string;
  numeroMedico: string;
  codigoMedico: string;
  fechaAprobacionPsicologo: string;
  fechaAprobacionFisio: string;

  numeroFactura: string;
  precio: number | null;

  notas: string;
}
