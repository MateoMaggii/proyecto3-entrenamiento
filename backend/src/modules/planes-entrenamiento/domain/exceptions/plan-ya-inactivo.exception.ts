import { DomainException } from '../../../../shared/domain/domain.exception';

export class PlanYaInactivoException extends DomainException {
  constructor(id: number | null) {
    super(
      id !== null
        ? `El plan de entrenamiento con id ${id} ya se encuentra inactivo.`
        : 'El plan de entrenamiento ya se encuentra inactivo.',
    );
  }
}
