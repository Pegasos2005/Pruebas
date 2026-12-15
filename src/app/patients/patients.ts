import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isoATexto } from '../shared/format';
import { aIso, desdeIso, IDIOMA, inicioSemana, textoSemana } from '../shared/week';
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

  private readonly inicio = computed(() => inicioSemana(desdeIso(this.week()) ?? new Date()));
  protected readonly semanaIso = computed(() => aIso(this.inicio()));
  protected readonly semana = computed(() => textoSemana(this.inicio()));
  protected readonly facturas = computed(() => this.view() === 'invoices');
  protected readonly pacientes = computed(() => this.store.enSemana(this.inicio()));
  protected readonly menuAbierto = signal(false);

  protected readonly fecha = isoATexto;

  protected coste(precio: number | null): string {
    return precio === null ? '—' : MONEDA.format(precio);
  }

  protected cerrarSiEsFuera(evento: Event): void {
    if (!this.selector().nativeElement.contains(evento.target as Node)) {
      this.menuAbierto.set(false);
    }
  }
}
