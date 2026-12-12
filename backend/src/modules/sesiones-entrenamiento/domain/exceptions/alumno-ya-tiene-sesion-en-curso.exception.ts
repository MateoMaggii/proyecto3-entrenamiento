import { DomainException } from '../../../../shared/domain/domain.exception';

export class AlumnoYaTieneSesionEnCursoException extends DomainException {
  constructor(alumnoId: number) { super(`El alumno ${alumnoId} ya tiene una sesión en curso.`); }
}