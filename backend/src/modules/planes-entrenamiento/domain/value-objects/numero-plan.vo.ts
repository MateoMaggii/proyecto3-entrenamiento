import { ValueObject } from '../../../../shared/domain/value-object.base';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';

interface NumeroPlanProps { valor: number; }

export class NumeroPlan extends ValueObject<NumeroPlanProps> {
  private constructor(props: NumeroPlanProps) { super(props); }

  static crear(valor: number): NumeroPlan {
    if (!Number.isInteger(valor) || valor < 1) {
      throw new ValidacionDeNegocioException('El número de plan debe ser un entero >= 1.');
    }
    return new NumeroPlan({ valor });
  }

  getValor(): number { return this.props.valor; }
}