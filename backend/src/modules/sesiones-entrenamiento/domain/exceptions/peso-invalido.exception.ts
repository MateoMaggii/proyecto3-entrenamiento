import { DomainException } from '../../../../shared/domain/domain.exception';

export class PesoInvalidoException extends DomainException {
  constructor(mensaje: string) { super(mensaje); }
}