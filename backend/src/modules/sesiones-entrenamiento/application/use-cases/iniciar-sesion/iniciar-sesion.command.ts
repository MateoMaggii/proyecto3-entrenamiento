export class IniciarSesionCommand {
  constructor(
    public readonly alumnoId: number,
    public readonly rutinaId: number,
  ) {}
}