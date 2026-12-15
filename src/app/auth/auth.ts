import { Injectable, signal } from '@angular/core';

const CLAVE_SESION = 'pruebas.sesion';

/**
 * Login simulado para la demo: las credenciales viajan en el JavaScript público,
 * así que no protege nada. Con un backend, este servicio llamará a la API.
 */
const USUARIO_DEMO = { correo: 'ejemplo@gmail.com', password: '12341234' };

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly _correo = signal(sessionStorage.getItem(CLAVE_SESION));

  /** Correo del usuario conectado, o `null` si no hay sesión. */
  readonly correo = this._correo.asReadonly();

  login(correo: string, password: string): boolean {
    const normalizado = correo.trim().toLowerCase();
    if (normalizado !== USUARIO_DEMO.correo || password !== USUARIO_DEMO.password) {
      return false;
    }
    sessionStorage.setItem(CLAVE_SESION, normalizado);
    this._correo.set(normalizado);
    return true;
  }

  logout(): void {
    sessionStorage.removeItem(CLAVE_SESION);
    this._correo.set(null);
  }
}
