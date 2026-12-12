import { DomainException } from '../../../../shared/domain/domain.exception';

export class PlanNoActivoParaSesionException extends DomainException {
  constructor(alumnoId: number) { super(`El alumno ${alumnoId} no tiene un plan activo.`); }
}