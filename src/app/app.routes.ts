import { Routes } from '@angular/router';
import { authGuard, invitadoGuard } from './auth/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Logga in',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: 'clientes',
    title: 'Kunder',
    canActivate: [authGuard],
    loadComponent: () => import('./clientes/clientes').then((m) => m.Clientes),
  },
  { path: '**', redirectTo: 'clientes' },
];
