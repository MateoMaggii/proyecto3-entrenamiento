import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_FINDER, type AlumnoFinder } from '../../finders/alumno.finder';
import { AlumnoResponse } from '../../responses/alumno.response';

@Injectable()
export class ListarAlumnosUseCase {
  constructor(
    @Inject(ALUMNO_FINDER)
    private readonly finder: AlumnoFinder,
  ) {}

  async execute(): Promise<AlumnoResponse[]> {
    return this.finder.listarTodos();
  }
}