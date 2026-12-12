import { DomainEvent } from '../../../../shared/domain/domain-event.base';

export class PlanCreadoEvent extends DomainEvent {
  constructor(
    public readonly planId: number,
    public readonly alumnoId: number,
    ocurridoEn: Date,
  ) {
    // Como el ID ahora es number y la clase base DomainEvent espera un number:
    super(planId, ocurridoEn);
  }

  getNombreEvento(): string {
    return 'PlanCreado';
  }
}