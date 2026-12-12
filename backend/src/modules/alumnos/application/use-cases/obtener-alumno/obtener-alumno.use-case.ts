import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_FINDER, type AlumnoFinder } from '../../finders/alumno.finder';
import { AlumnoResponse } from '../../responses/alumno.response';
import { ObtenerAlumnoQuery } from './obtener-alumno.query';
import { AlumnoNoEncontradoException } from 'src/modules/alumnos/domain/exceptions/alumno-no-encontrado.exception';

@Injectable()
export class ObtenerAlumnoUseCase {
  constructor(
    @Inject(ALUMNO_FINDER)
    private readonly finder: AlumnoFinder,
  ) {}

  async execute(query: ObtenerAlumnoQuery): Promise<AlumnoResponse | null> {
    const alumno = await this.finder.buscarPorId(query.id);
    
    // 👇 AGREGAR ESTA VALIDACIÓN
    if (!alumno) {
      throw new AlumnoNoEncontradoException(query.id);
    }
    
    return alumno;
  }
}