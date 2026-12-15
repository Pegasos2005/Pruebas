import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './header';

/** Marco común de las páginas con sesión iniciada. */
@Component({
  imports: [Header, RouterOutlet],
  selector: 'app-layout',
  template: `
    <app-header />
    <main><router-outlet /></main>
  `,
  styles: `
    main {
      max-width: 64rem;
      margin: 0 auto;
      padding: 1.5rem;
    }
  `,
})
export class Layout {}
