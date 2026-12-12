export interface AlumnoParaAuth {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  contrasenia: string; 
  activo: boolean;
}

export interface AlumnoConsultaPort {
  obtenerPorCorreo(correo: string): Promise<AlumnoParaAuth | null>;
}

export const ALUMNO_CONSULTA_PORT = Symbol('ALUMNO_CONSULTA_PORT');