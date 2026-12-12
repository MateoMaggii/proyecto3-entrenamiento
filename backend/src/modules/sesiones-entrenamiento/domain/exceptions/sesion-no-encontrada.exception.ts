import { DomainException } from '../../../../shared/domain/domain.exception';

export class SesionNoEncontradaException extends DomainException {
  constructor(id: number) { super(`No se encontró la sesión con id ${id}.`); }
}