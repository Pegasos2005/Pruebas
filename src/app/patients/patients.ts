import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { desdeIso, inicioSemana, textoSemana } from '../shared/week';
import { PatientsStore } from './patients-store';

@Component({
  imports: [RouterLink],
  selector: 'app-patients',
  styleUrl: './patients.scss',
  templateUrl: './patients.html',
})
export class Patients {
  private readonly store = inject(PatientsStore);

  /** Parámetro `?week=YYYY-MM-DD`; si falta o no es válido, se usa la semana actual. */
  readonly week = input<string>();

  private readonly inicio = computed(() => inicioSemana(desdeIso(this.week()) ?? new Date()));
  protected readonly semana = computed(() => textoSemana(this.inicio()));
  protected readonly pacientes = computed(() => this.store.enSemana(this.inicio()));
}
