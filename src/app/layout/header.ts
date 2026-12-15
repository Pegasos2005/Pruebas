import { Component, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../auth/auth';

type Panel = 'avisos' | 'usuario';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
  host: {
    '(document:click)': 'cerrarSiEsFuera($event)',
    '(keydown.escape)': 'abierto.set(null)',
  },
})
export class Header {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly correo = this.auth.correo;
  protected readonly abierto = signal<Panel | null>(null);

  protected alternar(panel: Panel): void {
    this.abierto.update((actual) => (actual === panel ? null : panel));
  }

  protected cerrarSiEsFuera(evento: Event): void {
    const dentro = (evento.target as Element).closest('.desplegable');
    if (!dentro || !this.elemento.nativeElement.contains(dentro)) {
      this.abierto.set(null);
    }
  }

  protected salir(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
