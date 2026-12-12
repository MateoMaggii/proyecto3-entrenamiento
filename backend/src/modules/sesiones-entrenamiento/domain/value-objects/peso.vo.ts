import { ValueObject } from '../../../../shared/domain/value-object.base';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';

interface PesoProps { valor: number; }

export class Peso extends ValueObject<PesoProps> {
  private constructor(props: PesoProps) { super(props); }

  static crear(valor: number | string): Peso {
    let num = typeof valor === 'string' ? Number(valor.trim().replace(',', '.')) : valor;
    if (Number.isNaN(num) || num < 0) {
      throw new ValidacionDeNegocioException('El peso debe ser mayor o igual a cero.');
    }
    return new Peso({ valor: Math.round(num * 100) / 100 });
  }

  getValor(): number { return this.props.valor; }
}