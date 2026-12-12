export const ObjetivoAlumno = {
  PERDIDA_PESO: 'Pérdida de peso',
  GANANCIA_MUSCULAR: 'Ganancia muscular',
  RESISTENCIA_CARDIOVASCULAR: 'Resistencia cardiovascular',
  FLEXIBILIDAD_MOVILIDAD: 'Flexibilidad y movilidad',
  REHABILITACION: 'Rehabilitación',
  MANTENIMIENTO_FISICO: 'Mantenimiento físico',
  RENDIMIENTO_DEPORTIVO: 'Rendimiento deportivo',
  TONIFICACION: 'Tonificación',
} as const;

export type ObjetivoAlumno =
  (typeof ObjetivoAlumno)[keyof typeof ObjetivoAlumno];

export const OBJETIVOS_ALUMNO: ObjetivoAlumno[] = Object.values(ObjetivoAlumno);

export const OBJETIVO_A_BACKEND: Record<ObjetivoAlumno, string> = {
  [ObjetivoAlumno.PERDIDA_PESO]: 'PERDIDA_PESO',
  [ObjetivoAlumno.GANANCIA_MUSCULAR]: 'GANANCIA_MUSCULAR',
  [ObjetivoAlumno.RESISTENCIA_CARDIOVASCULAR]: 'RESISTENCIA_CARDIOVASCULAR',
  [ObjetivoAlumno.FLEXIBILIDAD_MOVILIDAD]: 'FLEXIBILIDAD_MOVILIDAD',
  [ObjetivoAlumno.REHABILITACION]: 'REHABILITACION',
  [ObjetivoAlumno.MANTENIMIENTO_FISICO]: 'MANTENIMIENTO_FISICO',
  [ObjetivoAlumno.RENDIMIENTO_DEPORTIVO]: 'RENDIMIENTO_DEPORTIVO',
  [ObjetivoAlumno.TONIFICACION]: 'TONIFICACION',
};

export const BACKEND_A_OBJETIVO: Record<string, ObjetivoAlumno> = {
  PERDIDA_PESO: ObjetivoAlumno.PERDIDA_PESO,
  GANANCIA_MUSCULAR: ObjetivoAlumno.GANANCIA_MUSCULAR,
  RESISTENCIA_CARDIOVASCULAR: ObjetivoAlumno.RESISTENCIA_CARDIOVASCULAR,
  FLEXIBILIDAD_MOVILIDAD: ObjetivoAlumno.FLEXIBILIDAD_MOVILIDAD,
  REHABILITACION: ObjetivoAlumno.REHABILITACION,
  MANTENIMIENTO_FISICO: ObjetivoAlumno.MANTENIMIENTO_FISICO,
  RENDIMIENTO_DEPORTIVO: ObjetivoAlumno.RENDIMIENTO_DEPORTIVO,
  TONIFICACION: ObjetivoAlumno.TONIFICACION,
};

export interface Alumno {
  estado: string;
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  correo: string;
  contrasenia: string;
  objetivos: ObjetivoAlumno[];
  activo: boolean;
  creadoEn: string;
}

export type AlumnoFormValues = Omit<Alumno, 'id' | 'creadoEn' | 'activo'>;

export interface ErroresFormularioAlumno {
  nombre?: string;
  apellido?: string;
  dni?: string;
  telefono?: string;
  correo?: string;
  contrasenia?: string;
  objetivos?: string;
}

export const ALUMNO_MOCK: Alumno = {
  id: '1001',
  nombre: 'Lucas',
  apellido: 'Fernández',
  dni: '38742156',
  telefono: '+54 9 11 5678-1234',
  correo: 'lucas.fernandez@gmail.com',
  contrasenia: 'lucas2024',
  objetivos: [
    ObjetivoAlumno.GANANCIA_MUSCULAR,
    ObjetivoAlumno.RENDIMIENTO_DEPORTIVO,
  ],
  activo: true,
  creadoEn: '2024-03-15T10:30:00.000Z',
};

export const ALUMNOS_MOCK_INICIALES: Alumno[] = [ALUMNO_MOCK];
