import React from 'react';
import type { ApiError } from '../../../../api/ApiError';
import { BusinessRuleAlert } from '../../../../components/BusinessRuleAlert/businessRuleAlert';

interface AlertaReglaAlumnoProps {
  regla: ApiError | null;
  operacion: 'crear' | 'modificar' | 'eliminar';
  onCerrar: () => void;
}

const TITULO_POR_EXCEPCION: Record<string, string> = {
  CorreoAlumnoDuplicadoException: 'Correo electrónico duplicado',
  DniAlumnoDuplicadoException: 'DNI duplicado',
  AlumnoNoEncontradoException: 'Alumno no encontrado',
  AlumnoInvalidoException: 'Regla de negocio incumplida',
  ValidacionDeNegocioException: 'Regla de negocio incumplida',
};

const TITULO_POR_OPERACION: Record<
  AlertaReglaAlumnoProps['operacion'],
  string
> = {
  crear: 'No se pudo registrar el alumno',
  modificar: 'No se pudo actualizar el alumno',
  eliminar: 'No se pudo eliminar el alumno',
};

export const AlertaReglaAlumno: React.FC<AlertaReglaAlumnoProps> = ({
  regla,
  operacion,
  onCerrar,
}) => {
  if (!regla) return null;

  const titulo =
    TITULO_POR_EXCEPCION[regla.tipo] ?? TITULO_POR_OPERACION[operacion];

  return (
    <BusinessRuleAlert
      modal
      titulo={titulo}
      mensaje={regla.message}
      onCerrar={onCerrar}
    />
  );
};
