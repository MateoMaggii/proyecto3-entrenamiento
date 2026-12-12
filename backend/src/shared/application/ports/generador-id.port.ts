export interface GeneradorId {
  generar(): number;
}

export const GENERADOR_ID = Symbol('GENERADOR_ID');