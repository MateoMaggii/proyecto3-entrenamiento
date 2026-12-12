import { DomainException } from '../../../../shared/domain/domain.exception';
export class PlanNoEncontradoException extends DomainException {
  constructor(id: number) { super(`No se encontró el plan de entrenamiento con id ${id}.`); }
}