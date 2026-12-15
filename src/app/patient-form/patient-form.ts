import { Component, inject, input, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { COMPANIES } from '../models/company';
import { Patient } from '../models/patient';
import { PatientsStore } from '../patients/patients-store';
import { esPersonnummer, isoATexto, textoAIso } from '../shared/format';
import { aIso, desdeIso, inicioSemana, sumarDias } from '../shared/week';
import { Campo, CAMPOS, Clave, MAX_NOTAS, SECCIONES } from './fields';

function siHayTexto(valido: (texto: string) => boolean, error: string) {
  return ({ value }: AbstractControl<string>): ValidationErrors | null =>
    !value || valido(value) ? null : { [error]: true };
}

const conTexto = Validators.pattern(/\S/);
const fecha = siHayTexto((texto) => textoAIso(texto) !== null, 'fecha');
const dni = siHayTexto(esPersonnummer, 'dni');
const codigo = siHayTexto((texto) => /^[A-Z0-9]{6}$/.test(texto), 'codigo');

function salidaTrasEntrada(grupo: AbstractControl): ValidationErrors | null {
  const entrada = textoAIso(grupo.get('fechaEntrada')!.value);
  const salida = textoAIso(grupo.get('fechaSalida')!.value);
  return entrada && salida && salida < entrada ? { rango: true } : null;
}

const texto = (...validators: ((control: AbstractControl) => ValidationErrors | null)[]) =>
  new FormControl('', { nonNullable: true, validators });

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-patient-form',
  styleUrl: './patient-form.scss',
  templateUrl: './patient-form.html',
})
export class PatientForm implements OnInit {
  private readonly store = inject(PatientsStore);
  private readonly router = inject(Router);

  /** Parámetro de la ruta; no existe en `/patients/new`. */
  readonly id = input<string>();
  /** Semana y vista desde las que se abrió, para volver a ellas. */
  readonly week = input<string>();
  readonly view = input<string>();

  protected readonly secciones = SECCIONES;
  protected readonly companies = COMPANIES;
  protected readonly maxNotas = MAX_NOTAS;
  protected readonly original = signal<Patient | null>(null);

  protected readonly form = new FormGroup(
    {
      nombre: texto(Validators.required, conTexto),
      apellido: texto(Validators.required, conTexto),
      dni: texto(Validators.required, dni),
      telefono: texto(),
      mail: texto(Validators.email),
      alergias: texto(),
      fechaEntrada: texto(Validators.required, fecha),
      fechaSalida: texto(Validators.required, fecha),
      programa: texto(),
      hotel: texto(),
      company: texto(Validators.required),
      correoJefe: texto(Validators.email),
      telefonoJefe: texto(),
      nombreFamiliar: texto(),
      telefonoFamiliar: texto(),
      nombreMedico: texto(),
      numeroMedico: texto(),
      codigoMedico: texto(codigo),
      fechaAprobacionPsicologo: texto(fecha),
      fechaAprobacionFisio: texto(fecha),
      precio: new FormControl<number | null>(null, Validators.min(0)),
      numeroFactura: texto(),
      notas: texto(Validators.maxLength(MAX_NOTAS)),
    },
    { validators: salidaTrasEntrada },
  );

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      const entrada = inicioSemana(desdeIso(this.week()) ?? new Date());
      this.form.patchValue({
        fechaEntrada: isoATexto(aIso(entrada)),
        fechaSalida: isoATexto(aIso(sumarDias(entrada, 6))),
      });
      return;
    }
    const paciente = this.store.buscar(id);
    if (!paciente) {
      void this.router.navigateByUrl('/patients');
      return;
    }
    this.original.set(paciente);
    this.form.patchValue({
      ...paciente,
      fechaEntrada: isoATexto(paciente.fechaEntrada),
      fechaSalida: isoATexto(paciente.fechaSalida),
      fechaAprobacionPsicologo: isoATexto(paciente.fechaAprobacionPsicologo),
      fechaAprobacionFisio: isoATexto(paciente.fechaAprobacionFisio),
    });
  }

  /** Mensaje de error del campo, o `null` si está bien o aún no se ha tocado. */
  protected error(clave: Clave): string | null {
    const control = this.form.controls[clave];
    if (!control.touched) {
      return null;
    }
    const errores = control.errors;
    if (!errores) {
      return clave === 'fechaSalida' && this.form.hasError('rango')
        ? 'Avresan kan inte vara före ankomsten.'
        : null;
    }
    if (errores['required'] || errores['pattern']) return 'Fältet är obligatoriskt.';
    if (errores['email']) return 'Ange en giltig e-postadress.';
    if (errores['fecha']) return 'Ange ett giltigt datum, t.ex. 16-12-2026.';
    if (errores['dni']) return 'Använd formatet ÅÅÅÅMMDD-XXXX.';
    if (errores['codigo']) return 'Koden ska ha 6 bokstäver eller siffror.';
    if (errores['min']) return 'Priset kan inte vara negativt.';
    return `Högst ${MAX_NOTAS} tecken.`;
  }

  /** Al salir del campo, completa los guiones: `16122026` → `16-12-2026`. */
  protected normalizar(campo: Campo): void {
    const control = this.form.controls[campo.clave];
    if (typeof control.value !== 'string') {
      return;
    }
    let valor = control.value.trim();
    if (campo.tipo === 'fecha') {
      valor = valor.replace(/^(\d{1,2})[/. -]?(\d{1,2})[/. -]?(\d{4})$/, (_, d, m, a) =>
        [d.padStart(2, '0'), m.padStart(2, '0'), a].join('-'),
      );
    } else if (campo.clave === 'dni') {
      valor = valor.replace(/^(\d{8})\s*-?\s*(\d{4})$/, '$1-$2');
    } else if (campo.clave === 'codigoMedico') {
      valor = valor.toUpperCase();
    }
    if (valor !== control.value) {
      (control as FormControl<string>).setValue(valor);
    }
  }

  protected guardar(): void {
    CAMPOS.forEach((campo) => this.normalizar(campo));
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const primero = CAMPOS.find(({ clave }) => this.error(clave) !== null);
      document.getElementById(primero!.clave)?.focus();
      return;
    }
    const valor = this.form.getRawValue();
    const paciente: Patient = {
      ...valor,
      id: this.original()?.id ?? crypto.randomUUID(),
      fechaEntrada: textoAIso(valor.fechaEntrada)!,
      fechaSalida: textoAIso(valor.fechaSalida)!,
      fechaAprobacionPsicologo: textoAIso(valor.fechaAprobacionPsicologo) ?? '',
      fechaAprobacionFisio: textoAIso(valor.fechaAprobacionFisio) ?? '',
    };
    this.store.guardar(paciente);
    this.volver(paciente);
  }

  protected borrar(paciente: Patient): void {
    if (
      confirm(`Vill du ta bort ${paciente.nombre} ${paciente.apellido}? Det går inte att ångra.`)
    ) {
      this.store.borrar(paciente.id);
      this.volver(undefined, null);
    }
  }

  /** Vuelve a la lista; si el paciente guardado ya no está en esa semana, a la de su llegada. */
  protected volver(guardado?: Patient, seleccionado = guardado?.id ?? this.id() ?? null): void {
    let inicio = inicioSemana(desdeIso(this.week()) ?? new Date());
    if (guardado && !this.store.enSemana(inicio).some(({ id }) => id === guardado.id)) {
      inicio = inicioSemana(desdeIso(guardado.fechaEntrada)!);
    }
    void this.router.navigate(['/patients'], {
      queryParams: { week: aIso(inicio), view: this.view(), patient: seleccionado },
    });
  }
}
