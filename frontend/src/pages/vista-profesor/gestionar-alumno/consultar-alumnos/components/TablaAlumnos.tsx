import type { Alumno } from '../../components-comunes/types';
import { TablaConsulta } from '../../../consulta-comun/TablaConsulta';
import { FilaAlumno } from './FilaAlumno';

interface Props {
  alumnos: Alumno[];
  onVerPerfil: (id: string) => void;
}

const COLUMNAS = ['Alumno', 'DNI', 'Contacto', 'Estado', 'Acciones'];

export const TablaAlumnos = ({ alumnos, onVerPerfil }: Props) => (
  <TablaConsulta columnas={COLUMNAS}>
    {alumnos.map((alumno) => (
      <FilaAlumno key={alumno.id} alumno={alumno} onVerPerfil={onVerPerfil} />
    ))}
  </TablaConsulta>
);