import { ValueObject } from '../../../../shared/domain/value-object.base';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';

interface NumeroRutinaProps {
  valor: number;
}

export class NumeroRutina extends ValueObject<NumeroRutinaProps> {
  private constructor(props: NumeroRutinaProps) {
    super(props);
  }

  static crear(valor: number): NumeroRutina {
    if (![1, 2, 3].includes(valor)) {
      throw new ValidacionDeNegocioException('El número de rutina debe ser 1, 2 o 3.');
    }
    return new NumeroRutina({ valor });
  }

  getValor(): number {
    return this.props.valor;
  }
}