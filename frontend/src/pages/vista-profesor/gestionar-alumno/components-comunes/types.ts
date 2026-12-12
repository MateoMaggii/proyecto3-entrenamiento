import type { ObjetivoAlumno } from '../../../../types/alumno';

export {
  ObjetivoAlumno,
  OBJETIVOS_ALUMNO,
  OBJETIVO_A_BACKEND,
  BACKEND_A_OBJETIVO,
  ALUMNO_MOCK,
  ALUMNOS_MOCK_INICIALES,
} from '../../../../types/alumno';

export type {
  Alumno,
  AlumnoFormValues,
  ErroresFormularioAlumno,
} from '../../../../types/alumno';

// Espejo de AlumnoResponse del backend (lo usa la pantalla de crear plan)
export interface AlumnoResumen {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  activo: boolean;
  objetivos: ObjetivoAlumno[];
}

export type EstadoRegistro = 'ACTIVO' | 'INACTIVO';

// Fila del listado de "Consultar alumnos". Ajustalo a lo que devuelve alumnoApi.
export interface AlumnoListado {
  id: string | number;
  nombre: string;
  apellido: string;
  dni?: string;
  correo: string;
  telefono?: string;
  estado: EstadoRegistro;
}