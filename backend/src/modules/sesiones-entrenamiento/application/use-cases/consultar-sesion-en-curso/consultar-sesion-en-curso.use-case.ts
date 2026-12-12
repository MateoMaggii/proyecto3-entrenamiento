import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { ConsultarSesionEnCursoQuery } from './consultar-sesion-en-curso.query';

@Injectable()
export class ConsultarSesionEnCursoUseCase {
  constructor(@Inject(SESION_FINDER) private readonly finder: SesionFinder) {}
  async execute(query: ConsultarSesionEnCursoQuery): Promise<any> {
    return this.finder.buscarEnCursoPorAlumno(query.alumnoId);
  }
}