export class ObtenerHistorialPesosQuery {
  constructor(
    public readonly alumnoId: number,
    public readonly planId?: number,
  ) {}
}