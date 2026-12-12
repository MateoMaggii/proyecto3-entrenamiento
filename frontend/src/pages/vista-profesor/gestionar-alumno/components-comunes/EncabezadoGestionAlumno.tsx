import React from 'react';
import type { ReactNode } from 'react';

interface EncabezadoGestionAlumnoProps {
  titulo: string;
  subtitulo: string;
  icono: ReactNode;
  badge?: ReactNode;
}

export const EncabezadoGestionAlumno: React.FC<
  EncabezadoGestionAlumnoProps
> = ({ titulo, subtitulo, icono, badge }) => (
  <header className="gestionar-alumno-encabezado">
    <div className="gestionar-alumno-encabezado__principal">
      <div className="gestionar-alumno-encabezado__icono" aria-hidden="true">
        {icono}
      </div>
      <div>
        <h2 className="gestionar-alumno-encabezado__titulo">{titulo}</h2>
        <p className="gestionar-alumno-encabezado__subtitulo">{subtitulo}</p>
      </div>
    </div>
    {badge && <div>{badge}</div>}
  </header>
);
