import {PlanService} from '../../../../../services/planService';
import type { Plan } from '../../../../../types/plan';

export const planEntrenamientoApi = {
  obtenerPorEstado: (estado: string): Promise<Plan[]> => {
    if (estado === 'ACTIVO') return PlanService.obtenerActivos();
    if (estado === 'INACTIVO') return PlanService.obtenerInactivos();
    return PlanService.obtenerTodos();
  },

  obtenerPorId: (id: number): Promise<Plan> => PlanService.obtenerPorId(id),
};