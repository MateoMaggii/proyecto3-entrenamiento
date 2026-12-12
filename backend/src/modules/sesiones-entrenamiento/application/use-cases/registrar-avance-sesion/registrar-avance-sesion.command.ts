export class RegistrarSerieCommand {
  constructor(
    public readonly numeroSerie: number,
    public readonly peso: number,
    public readonly repeticiones: number,
  ) {}
}

export class RegistrarEjercicioCommand {
  constructor(
    public readonly ejercicioId: number,
    public readonly series: RegistrarSerieCommand[],
  ) {}
}

export class RegistrarBloquesCommand {
  constructor(
    public readonly calentamiento?: boolean,
    public readonly cardio?: boolean,
    public readonly estiramiento?: boolean,
  ) {}
}

export class RegistrarAvanceSesionCommand {
  constructor(
    public readonly sesionId: number,
    public readonly registros: RegistrarEjercicioCommand[],
    public readonly bloques?: RegistrarBloquesCommand,
  ) {}
}