import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isoATexto } from '../shared/format';
import { aIso, desdeIso, IDIOMA, inicioSemana, textoSemana } from '../shared/week';
import { Patient } from '../models/patient';
import { PatientsStore } from './patients-store';

const MONEDA = new Intl.NumberFormat(IDIOMA, {
  style: 'currency',
  currency: 'SEK',
  minimumFractionDigits: 0,
  useGrouping: true,
});

@Component({
  imports: [RouterLink],
  selector: 'app-patients',
  styleUrl: './patients.scss',
  templateUrl: './patients.html',
  host: {
    '(document:click)': 'cerrarSiEsFuera($event)',
    '(document:keydown.escape)': 'menuAbierto.set(false)',
  },
})
export class Patients {
  private readonly store = inject(PatientsStore);
  private readonly selector = viewChild.required<ElementRef<HTMLElement>>('selector');

  /** Parámetro `?week=YYYY-MM-DD`; si falta o no es válido, se usa la semana actual. */
  readonly week = input<string>();
  /** Parámetro `?view=invoices` para ver las facturas. */
  readonly view = input<string>();
  /** Parámetro `?patient=id` del paciente abierto en el panel; si falta, el primero de la lista. */
  readonly patient = input<string>();

  private readonly inicio = computed(() => inicioSemana(desdeIso(this.week()) ?? new Date()));
  protected readonly semanaIso = computed(() => aIso(this.inicio()));
  protected readonly semana = computed(() => textoSemana(this.inicio()));
  protected readonly facturas = computed(() => this.view() === 'invoices');
  protected readonly pacientes = computed(() => this.store.enSemana(this.inicio()));
  protected readonly seleccionado = computed<Patient | undefined>(
    () => this.pacientes().find(({ id }) => id === this.patient()) ?? this.pacientes()[0],
  );
  protected readonly vista = computed(() => (this.facturas() ? 'invoices' : null));
  protected readonly menuAbierto = signal(false);

  protected readonly fecha = isoATexto;

  protected coste(precio: number | null): string {
    return precio === null ? '—' : MONEDA.format(precio);
  }

  protected detalles(p: Patient): { etiqueta: string; valor: string; pendiente?: boolean }[] {
    const aprobacion = (etiqueta: string, iso: string) => ({
      etiqueta,
      valor: isoATexto(iso) || 'Väntar',
      pendiente: !iso,
    });
    return [
      { etiqueta: 'Personnummer', valor: p.dni },
      { etiqueta: 'Ankomst', valor: isoATexto(p.fechaEntrada) },
      { etiqueta: 'Avresa', valor: isoATexto(p.fechaSalida) },
      { etiqueta: 'Program', valor: p.programa || '—' },
      { etiqueta: 'Hotell', valor: p.hotel || '—' },
      aprobacion('Psykolog', p.fechaAprobacionPsicologo),
      aprobacion('Fysioterapeut', p.fechaAprobacionFisio),
      { etiqueta: 'Pris', valor: this.coste(p.precio) },
    ];
  }

  /** En pantallas estrechas el detalle queda debajo de la lista: se lleva a la vista. */
  protected mostrarDetalle(lista: HTMLElement, detalle: HTMLElement): void {
    if (detalle.getBoundingClientRect().top > lista.getBoundingClientRect().bottom) {
      detalle.scrollIntoView({ behavior: 'smooth' });
    }
  }

  protected cerrarSiEsFuera(evento: Event): void {
    if (!this.selector().nativeElement.contains(evento.target as Node)) {
      this.menuAbierto.set(false);
    }
  }
}
