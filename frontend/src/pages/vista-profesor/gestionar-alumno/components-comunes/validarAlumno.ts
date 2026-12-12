import { ValidationError } from 'yup';
import {
  alumnoCrearSchema,
  alumnoModificarSchema,
} from '../validations/alumnoSchema';
import type {
  Alumno,
  AlumnoFormValues,
  ErroresFormularioAlumno,
} from './types';

export async function validarFormularioAlumno(
  valores: AlumnoFormValues,
  modo: 'crear' | 'modificar' = 'crear',
): Promise<ErroresFormularioAlumno> {
  const esquema = modo === 'crear' ? alumnoCrearSchema : alumnoModificarSchema;

  try {
    await esquema.validate(valores, { abortEarly: false });
    return {};
  } catch (err) {
    if (err instanceof ValidationError) {
      const errores: ErroresFormularioAlumno = {};

      for (const issue of err.inner) {
        if (!issue.path) continue;
        const campo = issue.path as keyof ErroresFormularioAlumno;
        if (!errores[campo]) {
          errores[campo] = issue.message;
        }
      }

      if (Object.keys(errores).length === 0 && err.path) {
        const campo = err.path as keyof ErroresFormularioAlumno;
        errores[campo] = err.message;
      }

      return errores;
    }

    throw err;
  }
}

export function hayCambiosEnAlumno(
  actual: AlumnoFormValues,
  original: Alumno,
): boolean {
  const objetivosActuales = [...actual.objetivos].sort().join('|');
  const objetivosOriginales = [...original.objetivos].sort().join('|');

  return (
    actual.nombre !== original.nombre ||
    actual.apellido !== original.apellido ||
    actual.dni !== original.dni ||
    actual.telefono !== original.telefono ||
    actual.correo !== original.correo ||
    actual.contrasenia !== original.contrasenia ||
    objetivosActuales !== objetivosOriginales
  );
}
