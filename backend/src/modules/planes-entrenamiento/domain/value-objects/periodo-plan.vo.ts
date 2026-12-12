import { ValueObject } from '../../../../shared/domain/value-object.base';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';
import { DIAS_POR_SEMANA, DURACION_PLAN_EN_DIAS, DURACION_PLAN_EN_SEMANAS } from '../constants/reglas-plan.constants';

interface PeriodoPlanProps { inicio: Date; fin: Date; }

export class PeriodoPlan extends ValueObject<PeriodoPlanProps> {
  private static readonly MS_POR_DIA = 24 * 60 * 60 * 1000;
  private constructor(props: PeriodoPlanProps) { super(props); }

  static desdeInicio(inicio: Date): PeriodoPlan {
    if (!(inicio instanceof Date) || isNaN(inicio.getTime())) {
      throw new ValidacionDeNegocioException('La fecha de inicio no es válida.');
    }
    const fin = new Date(inicio.getTime() + DURACION_PLAN_EN_DIAS * PeriodoPlan.MS_POR_DIA);
    return new PeriodoPlan({ inicio, fin });
  }

  getInicio(): Date { return this.props.inicio; }
  getFin(): Date { return this.props.fin; }

  semanaActual(fechaActual: Date): number {
    const dias = Math.round((fechaActual.getTime() - this.props.inicio.getTime()) / PeriodoPlan.MS_POR_DIA);
    if (dias < 0) return 1;
    return Math.min(Math.floor(dias / DIAS_POR_SEMANA) + 1, DURACION_PLAN_EN_SEMANAS);
  }

  static reconstituir(inicio: Date, fin: Date): PeriodoPlan {
    // Este método es para el Mapper. No valida duración, asume que ya es válido.
    return new PeriodoPlan({ inicio, fin });
  }
}