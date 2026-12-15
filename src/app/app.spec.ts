import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('Acceso', () => {
  let harness: RouterTestingHarness;
  let router: Router;

  const pagina = () => harness.routeNativeElement!;

  async function enviar(correo: string, password: string) {
    for (const [id, valor] of Object.entries({ correo, password })) {
      const input = pagina().querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    }
    pagina().querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await harness.fixture.whenStable();
  }

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create('/clientes');
  });

  it('manda al login si no hay sesión', () => {
    expect(router.url).toBe('/login');
  });

  it('entra con las credenciales correctas y permite salir', async () => {
    await enviar('ejemplo@gmail.com', '12341234');
    await vi.waitFor(() => expect(router.url).toBe('/clientes'));
    await harness.fixture.whenStable();

    pagina().querySelector<HTMLButtonElement>('header button')!.click();
    await vi.waitFor(() => expect(router.url).toBe('/login'));
    expect(sessionStorage.length).toBe(0);
  });

  it('avisa si la contraseña es incorrecta', async () => {
    await enviar('ejemplo@gmail.com', 'otra');
    expect(router.url).toBe('/login');
    expect(pagina().querySelector('[role=alert]')!.textContent).toContain('Fel e-postadress');
  });

  it('marca los campos vacíos', async () => {
    await enviar('', '');
    expect(pagina().querySelectorAll('.error').length).toBe(2);
  });
});
