import { DomainException } from '../../../../shared/domain/domain.exception';

export class RepeticionesInvalidasException extends DomainException {
  constructor(mensaje: string) { super(mensaje); }
}