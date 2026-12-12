import { SesionEntrenamiento } from '../entities/sesion-entrenamiento.entity';

export interface SesionEntrenamientoRepository {
  guardar(sesion: SesionEntrenamiento): Promise<SesionEntrenamiento>;
  buscarPorId(id: number): Promise<SesionEntrenamiento | null>;
  buscarEnCursoPorAlumno(alumnoId: number): Promise<SesionEntrenamiento | null>;
}

export const SESION_ENTRENAMIENTO_REPOSITORY = Symbol('SESION_ENTRENAMIENTO_REPOSITORY');