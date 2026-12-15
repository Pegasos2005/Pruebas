import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth/auth';

/** Página provisional: aquí irá el CRUD de clientes. */
@Component({
  selector: 'app-clientes',
  styleUrl: './clientes.scss',
  templateUrl: './clientes.html',
})
export class Clientes {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly correo = this.auth.correo;

  protected salir(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
