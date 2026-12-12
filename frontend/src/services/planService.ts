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

  obtenerTodos: (filtros?: { alumnoId?: number; estado?: string }): Promise<Plan[]> => {
    // 1. Armamos la URL manualmente
    const params = new URLSearchParams();
    if (filtros?.estado) params.append('estado', filtros.estado);
    if (filtros?.alumnoId) params.append('alumnoId', filtros.alumnoId.toString());
    
    const queryString = params.toString();
    // Si hay filtros, la URL queda "?estado=INACTIVO". Si no, queda vacía.
    const url = queryString ? `${BASE}?${queryString}` : BASE;

    // 2. Se la pasamos al ApiService SIN el objeto { params: ... }
    return ApiService.get(url);
  },
  
  ObtenerPorId: (planId: number): Promise<Plan> => {
    return ApiService.get(`${BASE}/${planId}`);
  }
};