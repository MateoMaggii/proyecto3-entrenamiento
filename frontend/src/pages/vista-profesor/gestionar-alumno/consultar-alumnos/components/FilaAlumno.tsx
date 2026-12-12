import type { Alumno} from '../../components-comunes/types';
import { Button } from '../../../../../components/Button/Button';
import { BadgeEstado } from '../../../consulta-comun/BadgeEstado';

interface Props {
  alumno: Alumno;
  onVerPerfil: (id: string) => void;
}

export const FilaAlumno = ({ alumno, onVerPerfil }: Props) => (
  <tr>
    <td className="tabla-consulta__principal">
      {alumno.nombre} {alumno.apellido}
    </td>
    <td className="tabla-consulta__secundario">{alumno.dni ?? '-'}</td>
    <td className="tabla-consulta__secundario">
      <div>{alumno.correo}</div>
      <div className="tabla-consulta__detalle">{alumno.telefono}</div>
    </td>
    <td>
      <BadgeEstado estado={alumno.estado} />
    </td>
    <td>
      <Button variante="primario" onClick={() => onVerPerfil(String(alumno.id))}>
        Ver Perfil
      </Button>
    </td>
  </tr>
);