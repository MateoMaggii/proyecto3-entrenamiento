import { ApiService } from '../api/ApiService';
import { createCrudService } from '../api/createCrudService';
import { BACKEND_A_OBJETIVO, OBJETIVO_A_BACKEND } from '../types/alumno';
import type { Alumno, AlumnoFormValues, ObjetivoAlumno } from '../types/alumno';
import type { AlumnoResumen } from '../pages/vista-profesor/gestionar-alumno/components-comunes/types';

interface AlumnoDTO {
  id:  number;
  nombre: string;
  apellido: string;
  dni?: string;
  telefono?: string;
  correo: string;
  objetivos: string[];
  activo: boolean;
  creadoEn?: string;
}

const crud = createCrudService<AlumnoDTO>('alumnos');

const mapearObjetivosDesdeBackend = (objetivos: string[]): ObjetivoAlumno[] =>
  objetivos
    .map(
      (objetivo) =>
        BACKEND_A_OBJETIVO[objetivo] ?? (objetivo as ObjetivoAlumno),
    )
    .filter(Boolean);

const mapToDomain = (dto: AlumnoDTO, fallback?: Partial<Alumno>): Alumno => ({
  id: String(dto.id),
  nombre: dto.nombre,
  apellido: dto.apellido,
  dni: dto.dni ?? fallback?.dni ?? '',
  telefono: dto.telefono ?? fallback?.telefono ?? '',
  correo: dto.correo,
  contrasenia: '',
  objetivos: mapearObjetivosDesdeBackend(dto.objetivos ?? []),
  activo: dto.activo,
  creadoEn: dto.creadoEn ?? fallback?.creadoEn ?? new Date().toISOString(),
});

const mapToPayload = (
  datos: Partial<AlumnoFormValues>,
  omitirContraseniaVacia = false,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};
  if (datos.nombre !== undefined) payload.nombre = datos.nombre;
  if (datos.apellido !== undefined) payload.apellido = datos.apellido;
  if (datos.dni !== undefined) payload.dni = datos.dni;
  if (datos.telefono !== undefined) payload.telefono = datos.telefono;
  if (datos.correo !== undefined) payload.correo = datos.correo;
  if (datos.contrasenia !== undefined) {
    if (!omitirContraseniaVacia || datos.contrasenia.trim().length > 0) {
      payload.contrasenia = datos.contrasenia;
    }
  }
  if (datos.objetivos !== undefined) {
    payload.objetivos = datos.objetivos.map(
      (objetivo) => OBJETIVO_A_BACKEND[objetivo] ?? objetivo,
    );
  }
  return payload;
};

export const AlumnoService = {
  obtenerTodos: async (): Promise<Alumno[]> => {
    const response = await crud.obtenerTodos();
    return response.map((dto) => mapToDomain(dto));
  },

  obtenerPorId: async (id: string | number): Promise<Alumno | null> => {
    const response = await crud.obtenerPorId(Number(id));
    return response ? mapToDomain(response) : null;
  },

  // Buscador de la pantalla "Crear plan de entrenamiento"
  buscarPorNombre: async (texto: string): Promise<AlumnoResumen[]> => {
    const response = (await ApiService.get('/alumnos/buscar', {
      termino: texto.trim(),
    })) as AlumnoDTO[];
    return response.map((dto) => ({
      id: Number(dto.id),
      nombre: dto.nombre,
      apellido: dto.apellido,
      correo: dto.correo,
      activo: dto.activo,
      objetivos: mapearObjetivosDesdeBackend(dto.objetivos ?? []),
    }));
  },

  crear: async (nuevo: AlumnoFormValues): Promise<Alumno> => {
    const response = await crud.crear(mapToPayload(nuevo) as Partial<AlumnoDTO>);
    return mapToDomain(response, nuevo);
  },

  actualizar: async (
    id: string | number,
    datos: Partial<AlumnoFormValues>,
  ): Promise<Alumno> => {
    const response = await crud.patch(
      Number(id),
      mapToPayload(datos, true) as Partial<AlumnoDTO>,
    );
    return mapToDomain(response, datos);
  },

  eliminar: async (id: string | number): Promise<void> => {
    return crud.eliminar(Number(id));
  },
};