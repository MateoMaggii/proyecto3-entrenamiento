import { ValueObject } from '../../../../shared/domain/value-object.base';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';

interface EmailProps {
  valor: string;
}

export class Email extends ValueObject<EmailProps> {
  private constructor(props: EmailProps) {
    super(props);
  }

  static crear(valor: string): Email {
    const limpio = valor?.trim().toLowerCase();
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!limpio || !regex.test(limpio)) {
      throw new ValidacionDeNegocioException('El correo electrónico no es válido.');
    }

    return new Email({ valor: limpio });
  }

  getValor(): string {
    return this.props.valor;
  }
}