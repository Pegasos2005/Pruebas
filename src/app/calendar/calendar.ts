import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { aIso, IDIOMA, inicioSemana, sumarDias, textoSemana } from '../shared/week';

interface Dia {
  iso: string;
  numero: number;
  otroMes: boolean;
  /** Miércoles de su semana de reserva. */
  semana: string;
  etiqueta: string;
  primero: boolean;
  ultimo: boolean;
}

const MES_Y_ANO = new Intl.DateTimeFormat(IDIOMA, { month: 'long', year: 'numeric' });

@Component({
  imports: [RouterLink],
  selector: 'app-calendar',
  styleUrl: './calendar.scss',
  templateUrl: './calendar.html',
})
export class Calendar {
  protected readonly diasSemana = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'];
  protected readonly hoy = aIso(new Date());

  /** Día 1 del mes visible. */
  private readonly mes = signal(this.mesActual());
  /** Semana bajo el cursor o con el foco. */
  protected readonly destacada = signal<string | null>(null);

  protected readonly titulo = computed(() => MES_Y_ANO.format(this.mes()));
  protected readonly dias = computed(() => this.crearDias(this.mes()));
  protected readonly textoDestacada = computed(
    () => this.dias().find((dia) => dia.semana === this.destacada())?.etiqueta,
  );

  protected cambiarMes(meses: number): void {
    this.destacada.set(null);
    this.mes.update((mes) => new Date(mes.getFullYear(), mes.getMonth() + meses, 1));
  }

  protected irAHoy(): void {
    this.destacada.set(null);
    this.mes.set(this.mesActual());
  }

  private mesActual(): Date {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  }

  /** Filas de lunes a domingo, ampliadas para que ninguna semana de reserva del mes salga cortada. */
  private crearDias(mes: Date): Dia[] {
    const ultimoDelMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0);
    const lunes = sumarDias(inicioSemana(mes), -2);
    const domingo = sumarDias(inicioSemana(ultimoDelMes), 11);

    const dias: Dia[] = [];
    for (let fecha = lunes; fecha <= domingo; fecha = sumarDias(fecha, 1)) {
      const inicio = inicioSemana(fecha);
      const iso = aIso(fecha);
      dias.push({
        iso,
        numero: fecha.getDate(),
        otroMes: fecha.getMonth() !== mes.getMonth(),
        semana: aIso(inicio),
        etiqueta: textoSemana(inicio),
        primero: iso === aIso(inicio),
        ultimo: iso === aIso(sumarDias(inicio, 6)),
      });
    }
    return dias;
  }
}
