import { ApiService } from '../api/ApiService';
import type { Plan } from '../types/plan';
import type { CrearPlanPayload } from '../types/planForm';

const BASE = '/planes-entrenamiento';

export const PlanService = {
  obtenerActivo: (alumnoId: number): Promise<Plan> =>
    ApiService.get(`${BASE}/alumno/${alumnoId}/activo`),

  obtenerHistorial: (alumnoId: number): Promise<Plan[]> =>
    ApiService.get(`${BASE}/alumno/${alumnoId}`),

  inactivar: (planId: number): Promise<void> =>
    ApiService.patch(`${BASE}/${planId}/inactivar`),

  crear: (payload: CrearPlanPayload): Promise<Plan> =>
  ApiService.post(BASE, payload),

  obtenerTodos: (): Promise<Plan[]> => ApiService.get(BASE),

  obtenerActivos: (): Promise<Plan[]> => ApiService.get(`${BASE}/activos`),

  obtenerInactivos: (): Promise<Plan[]> => ApiService.get(`${BASE}/inactivos`),
  
    obtenerPorId: (planId: number): Promise<Plan> =>
    ApiService.get(`${BASE}/${planId}`),
};