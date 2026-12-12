import { Alumno } from '../entities/alumno.entity';

export interface AlumnoRepository {
  /**
   * Guarda un alumno nuevo o actualiza uno existente.
   * Devuelve la entidad con el ID asignado por la base de datos.
   */
  save(alumno: Alumno): Promise<Alumno>;

  /**
   * Busca un alumno por ID para operaciones de escritura (modificar, eliminar).
   * Devuelve la entidad de dominio completa, no un DTO.
   */
  buscarPorId(id: number): Promise<Alumno | null>;

  existePorId(id:number): Promise<boolean>;
}

export const ALUMNO_REPOSITORY = Symbol('ALUMNO_REPOSITORY');