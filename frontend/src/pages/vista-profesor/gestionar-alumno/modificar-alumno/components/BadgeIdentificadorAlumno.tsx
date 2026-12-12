import React from 'react';
import { Badge } from '../../../../../components/Badge/Badge';

interface BadgeIdentificadorAlumnoProps {
  id: string;
  creadoEn: string;
}

export const BadgeIdentificadorAlumno: React.FC<
  BadgeIdentificadorAlumnoProps
> = ({ id, creadoEn }) => {
  const fecha = new Date(creadoEn);
  const fechaFormateada = Number.isNaN(fecha.getTime())
    ? null
    : fecha.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

  return (
    <div className="badge-id-alumno">
      <span className="badge-id-alumno__etiqueta">ID de alumno</span>
      <Badge variante="exito" tamano="chico">
        #{id}
      </Badge>
      {fechaFormateada && (
        <span className="badge-id-alumno__fecha">
          Registrado el {fechaFormateada}
        </span>
      )}
    </div>
  );
};
