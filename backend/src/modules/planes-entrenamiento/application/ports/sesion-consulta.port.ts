export interface SesionConsultaPort {
  /**
   * Obtiene el peso que levantó el alumno en la última sesión finalizada
   * para un ejercicio en particular.
   */
  obtenerPesoAnterior(alumnoId: number, ejercicioId: number): Promise<number | null>;
}

export const SESION_CONSULTA_PORT = Symbol('SESION_CONSULTA_PORT');