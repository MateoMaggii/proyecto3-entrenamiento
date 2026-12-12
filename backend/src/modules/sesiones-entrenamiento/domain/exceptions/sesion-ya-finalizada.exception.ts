import { DomainException } from '../../../../shared/domain/domain.exception';

export class SesionYaFinalizadaException extends DomainException {
  constructor(id: number) { 
    super(`La sesión ${id} ya está finalizada y no puede modificarse.`); 
  }
}