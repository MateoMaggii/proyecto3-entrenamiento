import type { Plan } from '../../../../../types/plan';
import { Modal } from '../../../../../components/Modal/Modal';
import { Badge } from '../../../../../components/Badge/Badge';
import { DatoDetalle } from './DatoDetalle';
import { TarjetaRutina } from './TarjetaRutina';
import { ResultadoConsulta } from '../../../consulta-comun/ResultadoConsulta';
import './detalle-plan.css';

interface Props {
  plan: Plan;
  cargando: boolean;
  error: string | null;
  onReintentar: () => void;
  onClose: () => void;
}

export const DetallePlanModal = ({ plan, cargando, error, onReintentar, onClose }: Props) => {
  if (!plan) return null;

  // NUEVO: series y repeticiones de la semana actual
  const progresion = plan.progresionSemanal?.find((p) => p.semana === plan.semanaActual);

  return (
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
                {/* Listado de Rutinas */}
        <ResultadoConsulta
          cargando={cargando}
          error={error}
          vacio={!plan.rutinas?.length}
          tituloVacio="Este plan no tiene rutinas cargadas."
          onReintentar={onReintentar}
        >
          <div className="detalle-plan__lista-rutinas">
            {plan.rutinas?.map((rutina) => (
              <TarjetaRutina
                key={rutina.id}
                rutina={{
                  ...rutina,
                  items: rutina.items.map((item) => ({
                    ...item,
                    series: progresion?.series ?? null,
                    repeticiones: progresion?.repeticiones ?? null,
                  })),
                }}
              />
            ))}
          </div>
        </ResultadoConsulta>
      </div>
    </Modal>
  );
};