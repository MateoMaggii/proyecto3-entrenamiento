import { Inject, Injectable } from '@nestjs/common';
import { SESION_CONSULTA_PORT, type SesionConsultaPort, type HistorialPesoItem } from '../../ports/sesion-consulta.port';
import { PLAN_CONSULTA_PORT, type PlanConsultaPort } from '../../ports/plan-consulta.port';
import {
  EvolucionEjercicioResponse,
  RegistroPesoResponse,
} from '../../responses/evolucion-ejercicios.response';

@Injectable()
export class ObtenerEvolucionPesosUseCase {
  constructor(
    @Inject(SESION_CONSULTA_PORT) private readonly sesionPort: SesionConsultaPort,
    @Inject(PLAN_CONSULTA_PORT) private readonly planPort: PlanConsultaPort,
  ) {}

  async execute(alumnoId: number): Promise<EvolucionEjercicioResponse[]> {
    const plan = await this.planPort.obtenerPlanActivo(alumnoId);
    if (!plan) return [];

    // 1. Traemos TODO el historial (sin filtrar por plan) para el PR
    const historialTotal = await this.sesionPort.obtenerHistorialPesos(alumnoId);

    // 2. Traemos SOLO el historial del plan actual (variación e historial del gráfico)
    const historialPlanActual = await this.sesionPort.obtenerHistorialPesos(alumnoId, plan.id);

    // Agrupamos ambos historiales por ejercicio
    const agruparPorEjercicio = (historial: HistorialPesoItem[]) => {
      const map = new Map<number, HistorialPesoItem[]>();
      historial.forEach(item => {
        if (!map.has(item.ejercicioId)) map.set(item.ejercicioId, []);
        map.get(item.ejercicioId)!.push(item);
      });
      return map;
    };

    const porEjercicioTotal = agruparPorEjercicio(historialTotal);
    const porEjercicioPlan = agruparPorEjercicio(historialPlanActual);

    const resultado: EvolucionEjercicioResponse[] = [];

    // El mismo ejercicio puede estar en varias rutinas: se informa una sola vez
    const procesados = new Set<number>();

    // Iteramos sobre los ejercicios del plan actual
    for (const rutina of plan.rutinas) {
      for (const item of rutina.items) {
        if (procesados.has(item.ejercicioId)) continue;
        procesados.add(item.ejercicioId);

        const pesosTotales = porEjercicioTotal.get(item.ejercicioId) ?? [];

        // Si no hay registros ni siquiera históricos, no mostramos nada
        if (pesosTotales.length === 0) continue;

        // --- CÁLCULO DEL PR (Histórico) ---
        const prItem = pesosTotales.reduce((max, p) => (p.peso > max.peso ? p : max), pesosTotales[0]);

        // --- SESIONES DEL PLAN ACTUAL (de más vieja a más nueva) ---
        const sesionesPlan = [...(porEjercicioPlan.get(item.ejercicioId) ?? [])].sort(
          (a, b) => a.fecha.getTime() - b.fecha.getTime(),
        );

        // --- CÁLCULO DE VARIACIÓN (Solo Plan Actual) ---
        let pesoAnterior: number | null = null;
        let pesoReciente: number | null = null;
        let variacion: number | null = null;
        let porcentaje: number | null = null;

        if (sesionesPlan.length > 0) {
          pesoReciente = sesionesPlan[sesionesPlan.length - 1].peso;

          if (sesionesPlan.length > 1) {
            pesoAnterior = sesionesPlan[sesionesPlan.length - 2].peso;
            variacion = pesoReciente - pesoAnterior;
            if (pesoAnterior > 0) {
              porcentaje = Math.round((variacion / pesoAnterior) * 1000) / 10; // 1 decimal
            }
          }
        }

        resultado.push(new EvolucionEjercicioResponse(
          item.ejercicioId,
          pesosTotales[0].nombreEjercicio, // Usamos el nombre que vino del historial
          item.tipo,
          pesoAnterior,
          pesoReciente,
          variacion,
          porcentaje,
          prItem.peso,
          prItem.fecha.toISOString(),
          sesionesPlan.map((s) => new RegistroPesoResponse(s.fecha.toISOString(), s.peso)),
        ));
      }
    }

    return resultado;
  }
}