import { DomainException } from '../../../../shared/domain/domain.exception';

export class RutinaNoPerteneceAlPlanException extends DomainException {
  constructor(rutinaId: number) { super(`La rutina ${rutinaId} no pertenece al plan activo.`); }
}