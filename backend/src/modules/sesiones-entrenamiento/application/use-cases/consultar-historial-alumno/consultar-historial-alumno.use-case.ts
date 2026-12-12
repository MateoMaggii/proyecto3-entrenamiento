import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { HistorialSesionesPlanResponse } from '../../responses/historial-sesiones-plan.response';
import { ConsultarHistorialAlumnoQuery } from './consultar-historial-alumno.query';

@Injectable()
export class ConsultarHistorialAlumnoUseCase {
  constructor(@Inject(SESION_FINDER) private readonly finder: SesionFinder) {}

  async execute(query: ConsultarHistorialAlumnoQuery): Promise<HistorialSesionesPlanResponse> {
    return this.finder.buscarHistorialDeAlumnoPorPlan(query.alumnoId, query.planId);
  }
}