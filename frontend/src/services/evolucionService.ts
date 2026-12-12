import { ApiService } from '../api/ApiService';
import type { EvolucionEjercicio, GruposTrabajados, ResumenPlan } from '../types/evolucion';

const BASE = '/evolucion';

export const EvolucionService = {
  // GET /evolucion/alumno/:alumnoId/pesos
  obtenerPesos: (alumnoId: number): Promise<EvolucionEjercicio[]> =>
    ApiService.get(`${BASE}/alumno/${alumnoId}/pesos`),

  // GET /evolucion/alumno/:alumnoId/resumen-plan
  obtenerResumenPlan: (alumnoId: number): Promise<ResumenPlan> =>
    ApiService.get(`${BASE}/alumno/${alumnoId}/resumen-plan`),

  // GET /evolucion/alumno/:alumnoId/grupos-trabajados
  obtenerGruposTrabajados: (alumnoId: number): Promise<GruposTrabajados> =>
    ApiService.get(`${BASE}/alumno/${alumnoId}/grupos-trabajados`),
};