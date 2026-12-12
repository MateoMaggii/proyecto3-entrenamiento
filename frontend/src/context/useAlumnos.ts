import { createContext, useContext } from 'react';
import type { Alumno, AlumnoFormValues } from '../types/alumno';

export interface AlumnoContextType {
  alumnos: Alumno[];
  cargando: boolean;
  error: string | null;
  recargar: () => Promise<void>;
  crearAlumno: (nuevo: AlumnoFormValues) => Promise<Alumno>;
  actualizarAlumno: (id: string, datos: AlumnoFormValues) => Promise<Alumno>;
  eliminarAlumno: (id: string) => Promise<void>;
}

export const AlumnoContext = createContext<AlumnoContextType | undefined>(
  undefined,
);

export const useAlumnos = (): AlumnoContextType => {
  const context = useContext(AlumnoContext);
  if (!context) {
    throw new Error('useAlumnos debe usarse dentro de un AlumnoProvider');
  }
  return context;
};
