import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Auth } from './auth/auth';

describe('App', () => {
  let harness: RouterTestingHarness;
  let router: Router;

  const raiz = () => harness.fixture.nativeElement as HTMLElement;
  const uno = <T extends HTMLElement>(selector: string) => raiz().querySelector<T>(selector)!;

  async function clic(selector: string) {
    uno(selector).click();
    await harness.fixture.whenStable();
  }

  async function enviar(correo: string, password: string) {
    for (const [id, valor] of Object.entries({ correo, password })) {
      const input = uno<HTMLInputElement>(`#${id}`);
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    }
    await clic('button[type=submit]');
  }

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    router = TestBed.inject(Router);
  });

  describe('sin sesión', () => {
    beforeEach(async () => {
      harness = await RouterTestingHarness.create('/patients');
    });

    it('manda al login', () => {
      expect(router.url).toBe('/login');
    });

    it('entra al calendario con las credenciales correctas', async () => {
      await enviar('ejemplo@gmail.com', '12341234');
      await vi.waitFor(() => expect(router.url).toBe('/calendar'));
    });

    it('avisa si la contraseña es incorrecta', async () => {
      await enviar('ejemplo@gmail.com', 'otra');
      expect(router.url).toBe('/login');
      expect(uno('[role=alert]').textContent).toContain('no son correctos');
    });

    it('marca los campos vacíos', async () => {
      await enviar('', '');
      expect(raiz().querySelectorAll('.error').length).toBe(2);
    });
  });

  describe('con sesión', () => {
    beforeEach(async () => {
      TestBed.inject(Auth).login('ejemplo@gmail.com', '12341234');
      harness = await RouterTestingHarness.create('/');
      await harness.fixture.whenStable();
    });

    it('destaca de miércoles a martes y abre los pacientes de esa semana', async () => {
      expect(router.url).toBe('/calendar');
      uno('.hoy').dispatchEvent(new MouseEvent('mouseenter'));
      await harness.fixture.whenStable();

      const destacados = [...raiz().querySelectorAll('.destacado')];
      expect(destacados.length).toBe(7);
      expect(destacados[0].classList).toContain('primero');
      expect(destacados[6].classList).toContain('ultimo');

      await clic('.hoy');
      await vi.waitFor(() => expect(router.url).toMatch(/^\/patients\?week=\d{4}-\d\d-\d\d$/));
      await harness.fixture.whenStable();
      expect(raiz().querySelectorAll('tbody tr').length).toBe(5);
    });

    it('abre un solo panel a la vez y lo cierra al pulsar fuera', async () => {
      await clic('[aria-label=Notificaciones]');
      expect(uno('#panel-avisos').hidden).toBe(false);
      expect(uno('#panel-avisos').textContent).toContain('No hay notificaciones actualmente');

      await clic('[aria-label=Usuario]');
      expect(uno('#panel-avisos').hidden).toBe(true);
      expect(uno('#panel-usuario').hidden).toBe(false);

      await clic('h1');
      expect(uno('#panel-usuario').hidden).toBe(true);
    });

    it('cierra la sesión', async () => {
      await clic('.salir');
      await vi.waitFor(() => expect(router.url).toBe('/login'));
      expect(sessionStorage.length).toBe(0);
    });
  });
});
