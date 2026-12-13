import { Inject, Injectable } from '@nestjs/common';
import { PLAN_ENTRENAMIENTO_REPOSITORY, type PlanEntrenamientoRepository } from '../../../domain/repositories/plan-entrenamiento.repository';
import { PlanNoEncontradoException } from '../../../domain/exceptions/plan-no-encontrado.exception';
import { EJERCICIO_CONSULTA_PORT, type EjercicioConsultaPort } from '../../ports/ejercicio-consulta.port';
import { SESION_CONSULTA_PORT, type SesionConsultaPort } from '../../ports/sesion-consulta.port';
import { RELOJ_PORT, type RelojPort } from '../../../../../shared/application/ports/reloj.port';
import { PlanResponse } from '../../responses/plan-entrenamiento.response';

@Injectable()
export class ObtenerPlanPorIdUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
    private readonly repository: PlanEntrenamientoRepository,
    @Inject(EJERCICIO_CONSULTA_PORT)
    private readonly ejercicioConsulta: EjercicioConsultaPort,
    @Inject(SESION_CONSULTA_PORT)
    private readonly sesionConsulta: SesionConsultaPort,
    @Inject(RELOJ_PORT)
    private readonly reloj: RelojPort,
  ) {}

  async execute(id: number): Promise<PlanResponse> {
    const plan = await this.repository.buscarPorId(id);
    if (!plan) throw new PlanNoEncontradoException(id);

    const ids = [...new Set(plan.getRutinas().flatMap((r) => r.getItems().map((i) => i.getEjercicioId())))];
    const ejercicios = ids.length > 0 ? await this.ejercicioConsulta.obtenerPorIds(ids) : [];
    const nombres = new Map(ejercicios.map((e) => [e.id, e.nombre] as const));

    const pesos = new Map<number, number | null>(
      await Promise.all(
        ids.map(async (ejercicioId) => [
          ejercicioId,
          await this.sesionConsulta.obtenerPesoAnterior(plan.getAlumnoId(), ejercicioId),
        ] as const),
      ),
    );

    return PlanResponse.desdeDominio(plan, this.reloj.ahora(), nombres, pesos);
  }
}