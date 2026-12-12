import { DomainException } from '../../../../shared/domain/domain.exception';

export class SesionIncompletaException extends DomainException {
  constructor(pendientes: string[]) {
    super(`No se puede finalizar la sesión. Faltan completar: ${pendientes.join(', ')}.`);
  }
}