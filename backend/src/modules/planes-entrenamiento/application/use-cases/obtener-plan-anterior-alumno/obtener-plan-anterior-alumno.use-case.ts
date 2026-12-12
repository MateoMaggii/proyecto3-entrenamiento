import { Inject, Injectable } from '@nestjs/common';
import {
  PLAN_ENTRENAMIENTO_REPOSITORY,
  type PlanEntrenamientoRepository,
} from '../../../domain/repositories/plan-entrenamiento.repository';
import { PlanResumenResponse } from '../../responses/plan-entrenamiento.response';
import { ObtenerPlanAnteriorAlumnoCommand } from './obtener-plan-anterior-alumno.command';

@Injectable()
export class ObtenerPlanAnteriorAlumnoUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
    private readonly repository: PlanEntrenamientoRepository,
  ) {}

  async execute(
    command: ObtenerPlanAnteriorAlumnoCommand,
  ): Promise<PlanResumenResponse | null> {
    const historial = await this.repository.findHistorialByAlumno(command.alumnoId);
    // Ordenamos por numeroPlan descendente y tomamos el segundo (el anterior al actual)
    const ordenados = [...historial].sort(
      (a, b) => b.getNumeroPlan() - a.getNumeroPlan(),
    );
    const anterior = ordenados[1] ?? null;
    return anterior ? PlanResumenResponse.desdeDominio(anterior, new Date(), new Map(), new Map()) : null;
  }
}