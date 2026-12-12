import { TipoEjercicio } from '../../../../../shared/domain/enums/tipo-ejercicio.enum';

export class CrearItemRutinaCommand {
  constructor(
    public readonly ejercicioId: number,
    public readonly tipo: TipoEjercicio,
    public readonly pesoInicial: number | null,
    public readonly observacion: string | null,
  ) {}
}

export class CrearRutinaCommand {
  constructor(public readonly items: CrearItemRutinaCommand[]) {}
}

export class CrearPlanEntrenamientoCommand {
  constructor(
    public readonly alumnoId: number,
    public readonly nombre: string,
    public readonly fechaInicio: Date,
    public readonly microPausa: { minutos: number; segundos: number },
    public readonly macroPausa: { minutos: number; segundos: number },
    public readonly rutinas: CrearRutinaCommand[],
    public readonly incluyeCardio: boolean,
    public readonly incluyeEstiramiento: boolean,
  ) {}
}