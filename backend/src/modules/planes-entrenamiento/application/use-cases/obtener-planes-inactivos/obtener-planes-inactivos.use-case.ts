import { Inject, Injectable } from '@nestjs/common';
import {
  PLAN_ENTRENAMIENTO_REPOSITORY,
  type PlanEntrenamientoRepository,
} from '../../../domain/repositories/plan-entrenamiento.repository';
import { RELOJ_PORT, type RelojPort } from '../../../../../shared/application/ports/reloj.port';
import { PlanResponse } from '../../responses/plan-entrenamiento.response';
import { ObtenerPlanesInactivosQuery } from './obtener-planes-inactivos.query';

@Injectable()
export class ObtenerPlanesInactivosUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
    private readonly repository: PlanEntrenamientoRepository,
    @Inject(RELOJ_PORT)
    private readonly reloj: RelojPort,
  ) {}

  async execute(_query?: ObtenerPlanesInactivosQuery): Promise<PlanResponse[]> {
    const planes = await this.repository.buscarTodosInactivos();
    const fechaActual = this.reloj.ahora();

    return planes.map((plan) =>
      PlanResponse.desdeDominio(plan, fechaActual, new Map(), new Map()),
    );
  }
}
