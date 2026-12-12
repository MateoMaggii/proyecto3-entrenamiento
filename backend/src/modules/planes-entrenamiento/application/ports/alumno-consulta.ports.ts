export interface AlumnoParaPlan {
  id: number;
  activo: boolean;
}

export interface AlumnoResumen {
  id: number;
  nombre: string;
  apellido: string;
  dni: string;
  objetivo: string; // 👈 Agregamos el objetivo
}

export interface AlumnoConsultaPort {
  obtenerAlumno(id: number): Promise<AlumnoParaPlan | null>;
  obtenerTodos(): Promise<AlumnoResumen[]>;
}

export const ALUMNO_CONSULTA_PORT = Symbol('ALUMNO_CONSULTA_PORT');