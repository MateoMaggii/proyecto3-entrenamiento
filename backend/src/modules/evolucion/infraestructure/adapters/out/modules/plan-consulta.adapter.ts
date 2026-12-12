import { Injectable, Inject } from '@nestjs/common';
import { PlanConsultaPort, PlanParaEvolucion } from '../../../../application/ports/plan-consulta.port';
import { EJERCICIO_CONSULTA_PORT, type EjercicioConsultaPort } from '../../../../application/ports/ejercicio-consulta.port';
import { ObtenerPlanActivoUseCase } from '../../../../../planes-entrenamiento/application/use-cases/obtener-plan-activo/obtener-plan-activo.use-case';
import { ObtenerPlanActivoQuery } from '../../../../../planes-entrenamiento/application/use-cases/obtener-plan-activo/obtener-plan-activo.query';

@Injectable()
export class PlanConsultaAdapter implements PlanConsultaPort {
  constructor(
    private readonly planUseCase: ObtenerPlanActivoUseCase,
    @Inject(EJERCICIO_CONSULTA_PORT)
    private readonly ejercicioConsulta: EjercicioConsultaPort,
  ) {}

  async obtenerPlanActivo(alumnoId: number): Promise<PlanParaEvolucion | null> {
    // 1. Traemos el plan
    const plan = await this.planUseCase.execute(new ObtenerPlanActivoQuery(alumnoId));
    if (!plan) return null;

    // 2. Juntamos todos los IDs de ejercicios que tiene el plan
    const ejercicioIds = plan.rutinas.flatMap(r => r.items.map(i => i.ejercicioId));
    const idsUnicos = [...new Set(ejercicioIds)];

    // 3. Pedimos los grupos musculares al puerto de Ejercicios
    const gruposMap = new Map<number, string[]>();
    if (idsUnicos.length > 0) {
      const ejercicios = await this.ejercicioConsulta.obtenerPorIds(idsUnicos);
      ejercicios.forEach(e => gruposMap.set(e.id, e.gruposMusculares));
    }

    // 4. Armamos la respuesta con los músculos resueltos
    return {
      id: plan.id,
      rutinas: plan.rutinas.map(r => ({
        id: r.id,
        items: r.items.map(i => ({
          ejercicioId: i.ejercicioId,
          tipo: i.tipo,
          gruposMusculares: gruposMap.get(i.ejercicioId) ?? [], // 👈 Acá ya viajan los músculos reales
        })),
      })),
    };
  }
}