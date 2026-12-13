import { Inject, Injectable } from '@nestjs/common';
import { PLAN_ENTRENAMIENTO_REPOSITORY, type PlanEntrenamientoRepository } from '../../../domain/repositories/plan-entrenamiento.repository';
import { EJERCICIO_CONSULTA_PORT, type EjercicioConsultaPort } from '../../ports/ejercicio-consulta.port';
import { SESION_CONSULTA_PORT, type SesionConsultaPort } from '../../ports/sesion-consulta.port';
import { PlanResponse, RutinaResponse, ItemRutinaResponse } from '../../responses/plan-entrenamiento.response';
import { ObtenerPlanActivoQuery } from './obtener-plan-activo.query';
import { RELOJ_PORT, type RelojPort } from '../../../../../shared/application/ports/reloj.port';
import { PlanActivoNoEncontradoException } from '../../../domain/exceptions/plan-activo-no-encontrado.exception';

@Injectable()
export class ObtenerPlanActivoUseCase {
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

  async execute(query: ObtenerPlanActivoQuery): Promise<PlanResponse | null> {
    // 1. Buscamos el plan con sus rutinas e ítems
    const plan = await this.repository.buscarActivoPorAlumno(query.alumnoId);
    if (!plan) throw new PlanActivoNoEncontradoException();

    // 2. Juntamos todos los IDs de ejercicios únicos
    const ejercicioIds = plan.getRutinas().flatMap(r => r.getItems().map(i => i.getEjercicioId()));
    const idsUnicos = [...new Set(ejercicioIds)];

    // 3. Consultamos nombres y pesos a los otros módulos
    const nombresMap = new Map<number, string>();
    const pesosMap = new Map<number, number | null>();

    if (idsUnicos.length > 0) {
      // Pedimos nombres a Ejercicios
      const ejercicios = await this.ejercicioConsulta.obtenerPorIds(idsUnicos);
      ejercicios.forEach(e => nombresMap.set(e.id, e.nombre));

      // Pedimos pesos anteriores a Sesiones
      for (const id of idsUnicos) {
        const peso = await this.sesionConsulta.obtenerPesoAnterior(query.alumnoId, id);
        pesosMap.set(id, peso);
      }
    }

    // 4. Armamos la respuesta completa
    return PlanResponse.desdeDominio(plan, this.reloj.ahora(), nombresMap, pesosMap);
  }
}