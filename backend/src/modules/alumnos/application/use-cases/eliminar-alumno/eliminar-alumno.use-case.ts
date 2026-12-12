import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_REPOSITORY, type AlumnoRepository } from '../../../domain/repositories/alumno.repository';
import { EliminarAlumnoCommand } from './eliminar-alumno.command';
import { ValidacionDeNegocioException } from '../../../../../shared/domain/exceptions/validacion-de-negocio.exception';
import { AlumnoNoEncontradoException } from 'src/modules/alumnos/domain/exceptions/alumno-no-encontrado.exception';

@Injectable()
export class EliminarAlumnoUseCase {
  constructor(
    @Inject(ALUMNO_REPOSITORY)
    private readonly repository: AlumnoRepository,
  ) {}

  async execute(command: EliminarAlumnoCommand): Promise<void> {
    const alumno = await this.repository.buscarPorId(command.id);
    if (!alumno) {
      throw new AlumnoNoEncontradoException(command.id);
    }

    // Ahora usa el método de la entidad que creamos arriba
    alumno.darDeBaja();

    await this.repository.save(alumno);
  }
}