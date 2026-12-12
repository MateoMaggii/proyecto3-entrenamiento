export class HistorialPesoResponse {
  constructor(
    public readonly ejercicioId: number,
    public readonly peso: number,
    public readonly fecha: Date,
    public readonly planId: number,
    public readonly rutinaId: number,
  ) {}
}