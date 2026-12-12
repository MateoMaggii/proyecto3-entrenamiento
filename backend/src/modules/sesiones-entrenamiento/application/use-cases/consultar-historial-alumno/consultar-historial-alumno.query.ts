export class ConsultarHistorialAlumnoQuery {
  constructor(
    public readonly alumnoId: number,
    public readonly planId: number,
  ) {}
}