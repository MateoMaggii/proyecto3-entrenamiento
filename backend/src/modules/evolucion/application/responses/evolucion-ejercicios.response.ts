export class RegistroPesoResponse {
  constructor(
    public readonly fecha: string,
    public readonly peso: number,
  ) {}
}
export class EvolucionEjercicioResponse {
  constructor(
    public readonly ejercicioId: number,
    public readonly nombreEjercicio: string,
    public readonly tipo: string, //core o fuerza
    public readonly pesoAnterior: number | null,     // Del plan actual
    public readonly pesoReciente: number | null,     // Del plan actual
    public readonly variacionPeso: number | null,    // Del plan actual
    public readonly variacionPorcentual: number | null, // Del plan actual
    public readonly recordPersonalPR: number,        // Histórico (todos los planes)
    public readonly fechaPR: string | null,          // Histórico (todos los planes)
    public readonly historial: RegistroPesoResponse[],
  ) {}
}