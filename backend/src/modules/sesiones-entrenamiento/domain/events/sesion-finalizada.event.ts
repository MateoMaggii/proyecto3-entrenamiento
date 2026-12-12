import { DomainEvent } from '../../../../shared/domain/domain-event.base';

export class SesionFinalizadaEvent extends DomainEvent {
  constructor(
    public readonly sesionId: number,
    public readonly alumnoId: number,
    public readonly planId: number,
    ocurridoEn: Date,
  ) { super(sesionId, ocurridoEn); }

  getNombreEvento(): string { return 'SesionFinalizada'; }
}