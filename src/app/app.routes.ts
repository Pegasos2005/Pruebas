import { Routes } from '@angular/router';
import { authGuard, invitadoGuard } from './auth/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/layout').then((m) => m.Layout),
    children: [
      {
        path: 'calendar',
        loadComponent: () => import('./calendar/calendar').then((m) => m.Calendar),
      },
      {
        path: 'patients',
        loadComponent: () => import('./patients/patients').then((m) => m.Patients),
      },
      {
        path: 'patients/new',
        loadComponent: () => import('./patient-form/patient-form').then((m) => m.PatientForm),
      },
      {
        path: 'patients/:id',
        loadComponent: () => import('./patient-form/patient-form').then((m) => m.PatientForm),
      },
      { path: '**', redirectTo: '/calendar' },
    ],
  },
];
