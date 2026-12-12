import { SeriesRepeticiones } from './series-repeticiones.vo';

export interface EntradaProgresion {
  semana: number;
  seriesRepeticiones: SeriesRepeticiones;
  rir: number;
}

export class ProgresionSemanal {
  private static readonly TABLA: ReadonlyArray<EntradaProgresion> = [
    { semana: 1, seriesRepeticiones: SeriesRepeticiones.crear(3, 12), rir: 3 },
    { semana: 2, seriesRepeticiones: SeriesRepeticiones.crear(3, 10), rir: 3 },
    { semana: 3, seriesRepeticiones: SeriesRepeticiones.crear(4, 8), rir: 3 },
    { semana: 4, seriesRepeticiones: SeriesRepeticiones.crear(3, 9), rir: 2 },
  ];

  private constructor() {}
  static obtener(): ReadonlyArray<EntradaProgresion> { return ProgresionSemanal.TABLA; }
}