import { Inject, Injectable } from '@nestjs/common';
import { SESION_CONSULTA_PORT, type SesionConsultaPort } from '../../ports/sesion-consulta.port';
import { PLAN_CONSULTA_PORT, type PlanConsultaPort } from '../../ports/plan-consulta.port';

export class ResumenPlanResponse {
  constructor(
    public readonly sesionesFinalizadas: number,
    public readonly porcentajePorRutina: { rutinaId: number; porcentaje: number }[],
  ) {}
}

@Injectable()
export class ObtenerResumenPlanUseCase {
  constructor(
    @Inject(SESION_CONSULTA_PORT) private readonly sesionPort: SesionConsultaPort,
    @Inject(PLAN_CONSULTA_PORT) private readonly planPort: PlanConsultaPort,
  ) {}

  async execute(alumnoId: number): Promise<ResumenPlanResponse> {
    const plan = await this.planPort.obtenerPlanActivo(alumnoId);
    if (!plan) return new ResumenPlanResponse(0, []);

    // Traemos las sesiones finalizadas agrupadas por rutina
    const sesionesPorRutina = await this.sesionPort.contarSesionesFinalizadasPorRutina(alumnoId, plan.id);
    
    const totalSesiones = Object.values(sesionesPorRutina).reduce((a, b) => a + b, 0);
    
    const porcentajes = plan.rutinas.map(r => {
      const cant = sesionesPorRutina[r.id] || 0;
      return {
        rutinaId: r.id,
        porcentaje: totalSesiones > 0 ? (cant / totalSesiones) * 100 : 0,
      };
    });

    return new ResumenPlanResponse(totalSesiones, porcentajes);
  }
}