import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { ContarSesionesPorRutinaQuery } from './contar-sesiones-por-rutina.query';

@Injectable()
export class ContarSesionesPorRutinaUseCase {
  constructor(
    @Inject(SESION_FINDER)
    private readonly finder: SesionFinder,
  ) {}

  async execute(query: ContarSesionesPorRutinaQuery) {
    return this.finder.contarSesionesPorRutina(query.alumnoId, query.planId);
  }
}