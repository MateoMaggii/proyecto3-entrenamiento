import { DomainEvent } from '../../../../shared/domain/domain-event.base';

export class AlumnoCreadoEvent extends DomainEvent {
  constructor(
    public readonly alumnoId: number,
    public readonly correo: string,
    ocurridoEn: Date,
  ) {
    super(alumnoId, ocurridoEn);
  }

  getNombreEvento(): string {
    return 'AlumnoCreado';
  }
}