import { Inject, Injectable } from '@nestjs/common';
import { SESION_CONSULTA_PORT, type SesionConsultaPort } from '../../ports/sesion-consulta.port';
import { PLAN_CONSULTA_PORT, type PlanConsultaPort } from '../../ports/plan-consulta.port';

export class GrupoPorcentajeResponse {
  constructor(
    public readonly grupo: string,
    public readonly porcentaje: number,
  ) {}
}

export class GruposTrabajadosResponse {
  constructor(
    public readonly porcentaje: number,                 // cobertura de los grupos del plan
    public readonly trabajados: string[],
    public readonly contempladosEnPlan: string[],
    public readonly distribucion: GrupoPorcentajeResponse[], // 👈 nuevo
  ) {}
}

@Injectable()
export class ObtenerGruposTrabajadosUseCase {
  constructor(
    @Inject(SESION_CONSULTA_PORT) private readonly sesionPort: SesionConsultaPort,
    @Inject(PLAN_CONSULTA_PORT) private readonly planPort: PlanConsultaPort,
  ) {}

  async execute(alumnoId: number): Promise<GruposTrabajadosResponse> {
    const plan = await this.planPort.obtenerPlanActivo(alumnoId);
    if (!plan) return new GruposTrabajadosResponse(0, [], [], []);

    // 1. Todos los grupos que contempla el plan
    const gruposPlan = new Set<string>();
    plan.rutinas.forEach(r => r.items.forEach(i => i.gruposMusculares.forEach(g => gruposPlan.add(g))));

    // 2. Cuántas veces se trabajó cada grupo (sesiones finalizadas del plan)
    const historial = await this.sesionPort.obtenerHistorialPesos(alumnoId, plan.id);
    const conteo = new Map<string, number>();
    historial.forEach(item =>
      item.gruposMusculares.forEach(g => conteo.set(g, (conteo.get(g) ?? 0) + 1)),
    );
    const gruposTrabajados = new Set(conteo.keys());

    // 3. Cobertura: qué parte de los grupos del plan se trabajó (como antes)
    let trabajadosDelPlan = 0;
    gruposTrabajados.forEach(g => {
      if (gruposPlan.has(g)) trabajadosDelPlan++;
    });
    const porcentaje = gruposPlan.size > 0 ? (trabajadosDelPlan / gruposPlan.size) * 100 : 0;

    // 4. Distribución: qué parte del trabajo total fue de cada grupo
    const totalTrabajo = [...conteo.values()].reduce((a, b) => a + b, 0);
    const distribucion = [...new Set([...gruposPlan, ...conteo.keys()])]
      .map(grupo => new GrupoPorcentajeResponse(
        grupo,
        totalTrabajo > 0 ? Math.round(((conteo.get(grupo) ?? 0) / totalTrabajo) * 1000) / 10 : 0,
      ))
      .sort((a, b) => b.porcentaje - a.porcentaje);

    return new GruposTrabajadosResponse(
      porcentaje,
      Array.from(gruposTrabajados),
      Array.from(gruposPlan),
      distribucion,
    );
  }
}