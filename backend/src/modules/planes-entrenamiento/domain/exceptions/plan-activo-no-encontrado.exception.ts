import { DomainException } from '../../../../shared/domain/domain.exception';

export class PlanActivoNoEncontradoException extends DomainException {
  constructor() {
    super('El alumno no tiene un plan vigente.');
  }
}