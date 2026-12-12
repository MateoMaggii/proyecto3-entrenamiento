import { ValueObject } from '../../../../shared/domain/value-object.base';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';

export interface PausaProps {
  minutos: number;
  segundos: number;
}

export class Pausa extends ValueObject<PausaProps> {
  private constructor(props: PausaProps) { super(props); }

  static crear(props: PausaProps): Pausa {
    if (!Number.isInteger(props.minutos) || props.minutos < 0) {
      throw new ValidacionDeNegocioException('Los minutos de la pausa deben ser un entero >= 0.');
    }
    if (!Number.isInteger(props.segundos) || props.segundos < 0 || props.segundos > 59) {
      throw new ValidacionDeNegocioException('Los segundos de la pausa deben ser un entero entre 0 y 59.');
    }
    return new Pausa(props);
  }

  getMinutos(): number { return this.props.minutos; }
  getSegundos(): number { return this.props.segundos; }
}