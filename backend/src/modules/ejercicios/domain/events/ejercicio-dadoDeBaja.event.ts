import { DomainEvent } from '../../../../shared/domain/domain-event.base';

export class EjercicioDadoDeBajaEvent extends DomainEvent {
  constructor(
    public readonly ejercicioId: number,
    public readonly nombre: string,
    public readonly fechaFin: Date,
    ocurridoEn: Date,
  ) {
    super(ejercicioId, ocurridoEn);
  }

  getNombreEvento(): string {
    return 'EjercicioDadoDeBaja';
  }
}