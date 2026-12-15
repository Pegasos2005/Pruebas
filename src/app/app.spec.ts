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
    localStorage.clear();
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
      expect(uno('[role=alert]').textContent).toContain('Fel e-postadress');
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
      await clic('[aria-label=Aviseringar]');
      expect(uno('#panel-avisos').hidden).toBe(false);
      expect(uno('#panel-avisos').textContent).toContain('Det finns inga aviseringar just nu');

      await clic('[aria-label=Användare]');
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

    const textos = (selector: string) =>
      [...raiz().querySelectorAll(selector)].map((celda) => celda.textContent!.trim());

    async function rellenar(valores: Record<string, string>) {
      for (const [id, valor] of Object.entries(valores)) {
        const campo = uno<HTMLInputElement>(`#${id}`);
        campo.value = valor;
        campo.dispatchEvent(new Event(campo.tagName === 'SELECT' ? 'change' : 'input'));
        campo.dispatchEvent(new Event('blur'));
      }
      await harness.fixture.whenStable();
    }

    it('ordena por empresa y nombre, y cambia a facturas', async () => {
      await harness.navigateByUrl('/patients');
      expect(textos('td:last-child')).toEqual(['Diabetes', 'Hjärta', 'PH', 'PH', 'SoF']);
      expect(textos('td:first-child')).toEqual(['Lars', 'Elsa', 'Maja', 'Nils', 'Astrid']);

      await clic('h1 button');
      await clic('#menu-vista a');
      await vi.waitFor(() => expect(router.url).toContain('view=invoices'));
      await harness.fixture.whenStable();
      expect(textos('th')).toEqual(['Förnamn', 'Efternamn', 'Personnummer', 'Företag', 'Kostnad']);
      expect(textos('td:last-child')[0]).toMatch(/^12\s800\skr$/);
    });

    it('muestra en el panel el paciente elegido', async () => {
      await harness.navigateByUrl('/patients');
      expect(uno('h2').textContent).toBe('Lars Testsson');
      await clic('tbody tr:nth-child(2) .ficha');
      await vi.waitFor(() => expect(uno('h2').textContent).toBe('Elsa Testsson'));
      expect(textos('.elegido .ficha')).toEqual(['Elsa']);
      expect(textos('dd')).toContain('19820726-0000');

      await clic('.editar');
      await vi.waitFor(() => expect(uno('h1').textContent).toBe('Patientuppgifter'));
      await clic('.acciones button:nth-child(2)');
      await vi.waitFor(() => expect(uno('h2')?.textContent).toBe('Elsa Testsson'));
    });

    it('crea, edita y borra un paciente, y lo guarda en el navegador', async () => {
      await harness.navigateByUrl('/patients/new?week=2027-03-03');
      expect(uno<HTMLInputElement>('#fechaSalida').value).toBe('09-03-2027');
      await rellenar({
        nombre: 'Ada',
        apellido: 'Prueba',
        dni: '198001010000',
        company: 'RA',
        fechaAprobacionFisio: '1/2/2027',
      });
      await clic('button[type=submit]');
      await vi.waitFor(() => expect(router.url).toMatch(/^\/patients\?week=2027-03-03&patient=/));
      await harness.fixture.whenStable();
      expect(textos('td')).toEqual(['Ada', 'Prueba', 'Väntar', '01-02-2027', 'RA']);
      expect(JSON.parse(localStorage.getItem('svenskareapp.patients')!).at(-1)).toMatchObject({
        dni: '19800101-0000',
        fechaEntrada: '2027-03-03',
        precio: null,
      });

      await clic('.editar');
      await vi.waitFor(() => expect(uno('h1').textContent).toBe('Patientuppgifter'));
      await rellenar({ nombre: 'Eva' });
      await clic('button[type=submit]');
      await vi.waitFor(() => expect(textos('td')[0]).toBe('Eva'));

      await clic('.editar');
      await vi.waitFor(() => expect(uno('.borrar')).toBeTruthy());
      vi.stubGlobal('confirm', () => true);
      await clic('.borrar');
      vi.unstubAllGlobals();
      await vi.waitFor(() => expect(uno('.vacio')).toBeTruthy());
    });

    it('no guarda datos incorrectos', async () => {
      await harness.navigateByUrl('/patients/new');
      await rellenar({ dni: '12345678Z', fechaSalida: '01-01-2020', codigoMedico: 'ab1' });
      await clic('button[type=submit]');
      expect(router.url).toBe('/patients/new');
      expect([...raiz().querySelectorAll('.error')].map((e) => e.id)).toEqual([
        'nombre-error',
        'apellido-error',
        'dni-error',
        'fechaSalida-error',
        'company-error',
        'codigoMedico-error',
      ]);
      expect(localStorage.length).toBe(0);
    });
  });
});
