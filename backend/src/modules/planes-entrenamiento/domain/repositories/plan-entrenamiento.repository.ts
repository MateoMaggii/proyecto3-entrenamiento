import { PlanEntrenamiento } from '../entities/plan-entrenamiento.entity';

export interface PlanEntrenamientoRepository {
  guardar(plan: PlanEntrenamiento): Promise<PlanEntrenamiento>;
  buscarPorId(id: number): Promise<PlanEntrenamiento | null>;
  buscarActivoPorAlumno(alumnoId: number): Promise<PlanEntrenamiento | null>;
  buscarHistorialPorAlumno(alumnoId: number): Promise<PlanEntrenamiento[]>;
  findHistorialByAlumno(alumnoId: number): Promise<PlanEntrenamiento[]>;
  buscarPlanesActivosVencidos(fechaActual: Date): Promise<PlanEntrenamiento[]>;
  buscarTodosActivos(): Promise<PlanEntrenamiento[]>;
  buscarTodosInactivos(): Promise<PlanEntrenamiento[]>;
}

export const PLAN_ENTRENAMIENTO_REPOSITORY = Symbol('PLAN_ENTRENAMIENTO_REPOSITORY');