import { aIso, desdeIso, inicioSemana } from './week';

describe('semana de reserva', () => {
  it.each([
    ['2026-12-15', '2026-12-09'], // martes: último día
    ['2026-12-16', '2026-12-16'], // miércoles: primer día
    ['2027-01-01', '2026-12-30'], // cambio de año
    ['2026-03-31', '2026-03-25'], // cambio de hora
  ])('%s pertenece a la semana del %s', (dia, inicio) => {
    expect(aIso(inicioSemana(desdeIso(dia)!))).toBe(inicio);
  });

  it('rechaza fechas que no existen', () => {
    expect(desdeIso('2026-02-31')).toBeNull();
    expect(desdeIso('hola')).toBeNull();
    expect(desdeIso(undefined)).toBeNull();
  });
});
