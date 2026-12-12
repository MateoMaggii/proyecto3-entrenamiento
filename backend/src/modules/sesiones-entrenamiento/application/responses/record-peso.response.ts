export class RecordPesoResponse {
  constructor(
    public readonly ejercicioId: number,
    public readonly pesoMaximo: number,
    public readonly fecha: Date,
    public readonly planId: number,
    public readonly numeroPlan: number,
  ) {}
}