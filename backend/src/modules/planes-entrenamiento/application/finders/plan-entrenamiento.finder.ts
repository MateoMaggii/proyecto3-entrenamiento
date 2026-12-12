import { PlanResponse } from '../responses/plan-entrenamiento.response';

export interface PlanEntrenamientoFinder {
  buscarActivoPorAlumno(alumnoId: number): Promise<PlanResponse | null>;
  buscarPorId(id: number): Promise<PlanResponse | null>;
  listarPorAlumno(alumnoId: number): Promise<PlanResponse[]>;
  existeEjercicioEnPlanActivo(ejercicioId: number): Promise<boolean>;
  listarTodos(filtros?: {estado?:string}): Promise<PlanResponse[]>;
}

export const PLAN_ENTRENAMIENTO_FINDER = Symbol('PLAN_ENTRENAMIENTO_FINDER');