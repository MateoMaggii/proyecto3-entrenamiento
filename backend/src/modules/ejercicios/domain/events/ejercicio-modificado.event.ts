import { DomainEvent } from '../../../../shared/domain/domain-event.base';

export class EjercicioModificadoEvent extends DomainEvent {
  constructor(
    public readonly ejercicioId: number,
    public readonly nombre: string,
    ocurridoEn: Date,
  ) {
    super(ejercicioId, ocurridoEn);
  }

  getNombreEvento(): string {
    return 'EjercicioModificado';
  }
}