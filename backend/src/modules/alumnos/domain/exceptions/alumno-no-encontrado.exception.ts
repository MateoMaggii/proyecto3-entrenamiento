import { DomainException } from '../../../../shared/domain/domain.exception';

export class AlumnoNoEncontradoException extends DomainException {
  constructor(id: number) {
    super(`No se encontró el alumno con identificador "${id}".`);
  }
}
