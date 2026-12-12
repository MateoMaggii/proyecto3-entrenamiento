import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { ConsultarHistorialSesionesPlanQuery } from './consultar-historial-sesiones-plan.query';

@Injectable()
export class ConsultarHistorialSesionesPlanUseCase {
  constructor(@Inject(SESION_FINDER) private readonly finder: SesionFinder) {}
  async execute(query: ConsultarHistorialSesionesPlanQuery): Promise<any[]> {
    return this.finder.buscarHistorialPorPlan(query.planId);
  }
}