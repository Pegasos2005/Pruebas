import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

/** Solo deja pasar con sesión iniciada. */
export const authGuard: CanActivateFn = () =>
  inject(Auth).correo() !== null || inject(Router).createUrlTree(['/login']);

/** Evita volver al login si ya hay sesión. */
export const invitadoGuard: CanActivateFn = () =>
  inject(Auth).correo() === null || inject(Router).createUrlTree(['/calendar']);
