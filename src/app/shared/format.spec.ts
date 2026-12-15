import { esPersonnummer, isoATexto, textoAIso } from './format';

describe('formatos', () => {
  it('convierte fechas en los dos sentidos', () => {
    expect(isoATexto('2026-12-16')).toBe('16-12-2026');
    expect(isoATexto('')).toBe('');
    expect(textoAIso('16-12-2026')).toBe('2026-12-16');
    expect(textoAIso('31-02-2026')).toBeNull();
    expect(textoAIso('2026-12-16')).toBeNull();
  });

  it.each([
    ['19680412-0000', true],
    ['19680472-0000', true], // número de coordinación
    ['19681312-0000', false],
    ['680412-0000', false],
    ['12345678Z', false],
  ])('personnummer %s: %s', (texto, valido) => {
    expect(esPersonnummer(texto)).toBe(valido);
  });
});
