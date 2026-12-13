import { DomainException } from '../../../../shared/domain/domain.exception';

export class EjercicioDadoDeBajaException extends DomainException {
  constructor(ejercicioId: number) {
    super(`El ejercicio con id ${ejercicioId} se encuentra dado de baja y no puede asignarse a un plan.`);
    this.name = 'EjercicioDadoDeBajaException';
  }
}