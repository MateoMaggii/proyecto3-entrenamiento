import { Inject, Injectable } from '@nestjs/common';
import { PLAN_ENTRENAMIENTO_REPOSITORY, type PlanEntrenamientoRepository } from '../../../domain/repositories/plan-entrenamiento.repository';
import { RELOJ_PORT, type RelojPort } from '../../../../../shared/application/ports/reloj.port';
import { EJERCICIO_CONSULTA_PORT, type EjercicioConsultaPort } from '../../ports/ejercicio-consulta.port';
import { PlanResponse } from '../../responses/plan-entrenamiento.response';

@Injectable()
export class obtenerPlanesActivosUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
    private readonly repository: PlanEntrenamientoRepository,
    @Inject(RELOJ_PORT)
    private readonly reloj: RelojPort,
    @Inject(EJERCICIO_CONSULTA_PORT)
    private readonly ejercicioConsulta: EjercicioConsultaPort,
  ) {}

  async execute(): Promise<PlanResponse[]> {
    const planes = await this.repository.buscarTodosActivos();

    const ids = [...new Set(planes.flatMap((p) =>
      p.getRutinas().flatMap((r) => r.getItems().map((i) => i.getEjercicioId())),
    ))];
    const ejercicios = ids.length > 0 ? await this.ejercicioConsulta.obtenerPorIds(ids) : [];
    const nombres = new Map(ejercicios.map((e) => [e.id, e.nombre] as const));

    const fechaActual = this.reloj.ahora();
    return planes.map((plan) => PlanResponse.desdeDominio(plan, fechaActual, nombres, new Map()));
  }
}