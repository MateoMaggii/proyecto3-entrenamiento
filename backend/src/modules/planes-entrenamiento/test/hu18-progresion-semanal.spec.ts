import { SeriesRepeticiones } from '../domain/value-objects/series-repeticiones.vo';
import { ProgresionSemanal } from '../domain/value-objects/progresion-semanal.vo';
import { ValidacionDeNegocioException } from 'src/shared/domain/exceptions/validacion-de-negocio.exception';

describe('HU 18 - Gestionar progresión semanal', () => {
  it('CP-018-02: series y repeticiones son obligatorias', () => {
    expect(() => SeriesRepeticiones.crear(undefined as any, 10)).toThrow('Las series deben ser >= 1.');
    expect(() => SeriesRepeticiones.crear(3, undefined as any)).toThrow('Las repeticiones deben ser >= 1.');
  });

  it('CP-018-04: se rechazan cantidades inválidas o con formato inválido', () => {
    const invalidos: [any, any][] = [
      [0, 10],     // series en cero
      [3, -1],     // repeticiones negativas
      [2.5, 10],   // series con decimales
      ['3', 10],   // series como texto
      [3, 'diez'], // repeticiones como texto
    ];

    invalidos.forEach(([series, repeticiones]) =>
      expect(() => SeriesRepeticiones.crear(series, repeticiones)).toThrow(ValidacionDeNegocioException),
    );
  });

  it('CP-018-06: consulta de las progresiones semanales del plan', () => {
    const progresion = ProgresionSemanal.obtener().map((p) => ({
      semana: p.semana,
      series: p.seriesRepeticiones.getSeries(),
      repeticiones: p.seriesRepeticiones.getRepeticiones(),
      rir: p.rir,
    }));

    expect(progresion).toEqual([
      { semana: 1, series: 3, repeticiones: 12, rir: 3 },
      { semana: 2, series: 3, repeticiones: 10, rir: 3 },
      { semana: 3, series: 4, repeticiones: 8, rir: 3 },
      { semana: 4, series: 3, repeticiones: 9, rir: 2 },
    ]);
  });

  // DEUDA TÉCNICA
  it.skip('CP-018-01: Registro de series y repeticiones de cada semana (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-018-03: Asociación de progresiones semanales a un plan (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-018-05: Asociación de progresiones a un plan inexistente (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-018-07: Modificación de progresiones con datos inválidos (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-018-08: Modificación exitosa de progresiones semanales (Deuda técnica)', () => {
    // No implementado
  });
});