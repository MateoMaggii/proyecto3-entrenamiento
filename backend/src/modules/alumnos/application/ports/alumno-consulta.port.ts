export interface AlumnoConsultaPort {
  /**
   * Devuelve true si el alumno existe y está activo.
   */
  existeAlumno(alumnoId: number): Promise<boolean>;

  /**
   * Devuelve los datos básicos del alumno, o null si no existe.
   */
  obtenerAlumno(alumnoId: number): Promise<AlumnoResumen | null>;
}

export interface AlumnoResumen {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  activo: boolean;
}

export const ALUMNO_CONSULTA_PORT = Symbol('ALUMNO_CONSULTA_PORT');