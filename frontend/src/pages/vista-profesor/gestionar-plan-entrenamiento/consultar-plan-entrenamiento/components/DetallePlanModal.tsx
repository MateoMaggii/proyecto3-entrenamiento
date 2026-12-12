import type { Plan } from '../../../../../types/plan';
import { Modal } from '../../../../../components/Modal/Modal';
import { Badge } from '../../../../../components/Badge/Badge';
import { DatoDetalle } from './DatoDetalle';
import { TarjetaRutina } from './TarjetaRutina';
import './detalle-plan.css';

interface Props {
  plan: Plan;
  onClose: () => void;
}

export const DetallePlanModal = ({ plan, onClose }: Props) => {
  if (!plan) return null;
  
  return(
    <Modal abierto onCerrar={onClose} titulo={`Detalle del Plan #${plan.numeroPlan}`}>
      <div className="detalle-plan">
        <div className="detalle-plan__grid">
          <DatoDetalle etiqueta="Nombre del Plan">{plan.nombre}</DatoDetalle>
          <DatoDetalle etiqueta="Estado">
            <Badge variante={plan.estado === 'ACTIVO' ? 'exito' : 'neutral'}>{plan.estado}</Badge>
          </DatoDetalle>
          <DatoDetalle etiqueta="Semana Actual">Semana {plan.semanaActual} de 4</DatoDetalle>
        </div>

        {/* Listado de Rutinas */}
        <div className="detalle-plan__lista-rutinas">
          {plan.rutinas && plan.rutinas.length > 0 ? (
            plan.rutinas.map((rutina) => (
              <TarjetaRutina key={rutina.id} rutina={rutina} />
            ))
          ) : (
            <p style={{ color: '#888', fontStyle: 'italic' }}>Este plan no tiene rutinas cargadas.</p>
          )}
        </div>

      </div>
    </Modal>
  );
};