import React from 'react';
import { Badge } from '../../../../../components/Badge/Badge';
import type { Alumno } from '../../components-comunes/types';
import { TarjetaAlumnoResumen } from './TarjetaAlumnoResumen';

interface ListaAlumnosRecientesProps {
  alumnos: Alumno[];
}

export const ListaAlumnosRecientes: React.FC<ListaAlumnosRecientesProps> = ({
  alumnos,
}) => {
  if (alumnos.length === 0) return null;

  return (
    <section className="lista-alumnos-recientes">
      <div className="lista-alumnos-recientes__cabecera">
        <h3 className="lista-alumnos-recientes__titulo">
          Alumnos registrados
        </h3>
        <Badge variante="exito" tamano="chico">
          {alumnos.length}
        </Badge>
      </div>

      <div className="lista-alumnos-recientes__items">
        {alumnos.map((alumno) => (
          <TarjetaAlumnoResumen key={alumno.id} alumno={alumno} />
        ))}
      </div>
    </section>
  );
};
