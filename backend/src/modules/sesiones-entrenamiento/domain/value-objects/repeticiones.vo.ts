import { ValueObject } from '../../../../shared/domain/value-object.base';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';

interface RepeticionesProps { valor: number; }

export class Repeticiones extends ValueObject<RepeticionesProps> {
  private constructor(props: RepeticionesProps) { super(props); }

  static crear(valor: number | string): Repeticiones {
    let num = typeof valor === 'string' ? Number(valor.trim()) : valor;
    if (!Number.isInteger(num) || num < 0) {
      throw new ValidacionDeNegocioException('Las repeticiones deben ser un entero >= 0.');
    }
    return new Repeticiones({ valor: num });
  }

  getValor(): number { return this.props.valor; }
}