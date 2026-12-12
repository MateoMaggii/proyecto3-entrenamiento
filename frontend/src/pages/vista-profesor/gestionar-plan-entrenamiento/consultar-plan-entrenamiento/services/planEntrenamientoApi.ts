import {PlanService} from '../../../../../services/planService';
import type { Plan } from '../../../../../types/plan';

export const planEntrenamientoApi = {
  // GET /planes-entrenamiento?alumnoId=...&estado=...
  obtenerTodos: async (filtros?: { alumnoId?: number; estado?: string }): Promise<Plan[]> => {
    return PlanService.obtenerTodos(filtros);
  },

  // GET /planes-entrenamiento/:id
  obtenerPorId: async (id: number): Promise<Plan> => {
    return PlanService.ObtenerPorId(id);
  }
};