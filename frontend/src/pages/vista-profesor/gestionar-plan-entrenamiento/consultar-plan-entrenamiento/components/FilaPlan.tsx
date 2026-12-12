import type { Plan } from '../../../../../types/plan';
import { Button } from '../../../../../components/Button/Button';
import { BadgeEstado } from '../../../consulta-comun/BadgeEstado';
import { formatearFecha } from '../../../consulta-comun/formatearFecha';

interface Props {
  plan: Plan;
  onVerDetalle: (id: string) => void;
}

export const FilaPlan = ({ plan, onVerDetalle }: Props) => (
  <tr>
    <td className="tabla-consulta__principal">{plan.alumnoId}</td>
    <td>{plan.nombre}</td>
    <td className="tabla-consulta__secundario">
      {formatearFecha(plan.fechaInicio)} al {formatearFecha(plan.fechaFin)}
    </td>
    <td>
      <BadgeEstado estado={plan.estado} />
    </td>
    <td>
      <Button variante="secundario" onClick={() => onVerDetalle(String(plan.id))}>
        Ver Detalle
      </Button>
    </td>
  </tr>
);