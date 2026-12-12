import React from 'react';
import { Badge } from '../../../../../components/Badge/Badge';
import type { Alumno } from '../../components-comunes/types';

interface TarjetaAlumnoResumenProps {
  alumno: Alumno;
}

export const TarjetaAlumnoResumen: React.FC<TarjetaAlumnoResumenProps> = ({
  alumno,
}) => (
  <article className="tarjeta-alumno-resumen">
    <div>
      <div className="tarjeta-alumno-resumen__nombre">
        {alumno.apellido}, {alumno.nombre}
      </div>
      <div className="tarjeta-alumno-resumen__detalle">
        DNI: {alumno.dni} · {alumno.correo}
      </div>
    </div>

    <div className="tarjeta-alumno-resumen__objetivos">
      {alumno.objetivos.map((objetivo) => (
        <Badge key={objetivo} variante="exito" tamano="chico">
          {objetivo}
        </Badge>
      ))}
    </div>
  </article>
);
