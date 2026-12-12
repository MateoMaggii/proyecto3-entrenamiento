import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_FINDER, type AlumnoFinder } from '../../finders/alumno.finder';
import { AlumnoResponse } from '../../responses/alumno.response';
import { BuscarAlumnosQuery } from './buscar-alumnos.query';

@Injectable()
export class BuscarAlumnosUseCase {
  constructor(
    @Inject(ALUMNO_FINDER)
    private readonly finder: AlumnoFinder,
  ) {}

  async execute(query: BuscarAlumnosQuery): Promise<AlumnoResponse[]> {
    if (!query.termino || query.termino.trim() === '') {
      return [];
    }
    return this.finder.buscarPorNombre(query.termino.trim());
  }
}