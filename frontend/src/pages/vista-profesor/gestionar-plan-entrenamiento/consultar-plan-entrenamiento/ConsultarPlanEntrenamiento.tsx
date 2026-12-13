import { PaginaConsulta } from '../../consulta-comun/PaginaConsulta';
import { ResultadoConsulta } from '../../consulta-comun/ResultadoConsulta';
import { useConsultarPlanes } from './hooks/useConsultarPlanes';
import { FiltroEstadoPlan } from './components/FiltroEstadoPlan';
import { TablaPlanes } from './components/TablaPlanes';
import { DetallePlanModal } from './components/DetallePlanModal';

export const ConsultarPlanEntrenamiento = () => {
  const consulta = useConsultarPlanes();

  return (
    <PaginaConsulta
      titulo="Consultar Planes de Entrenamiento"
      subtitulo="Revisa el historial y los planes activos de tus alumnos."
    >
      <FiltroEstadoPlan estado={consulta.estado} onCambiar={consulta.setEstado} />

      <ResultadoConsulta
        cargando={consulta.cargando}
        error={consulta.error}
        vacio={consulta.planes.length === 0}
        tituloVacio="No se encontraron planes de entrenamiento."
        onReintentar={consulta.recargar}
      >
        <TablaPlanes planes={consulta.planes} onVerDetalle={consulta.verDetalle} />
      </ResultadoConsulta>

      {consulta.detalle && (
        <DetallePlanModal
          plan={consulta.detalle}
          cargando={consulta.cargandoDetalle}
          error={consulta.errorDetalle}
          onReintentar={() => consulta.verDetalle(String(consulta.detalle!.id))}
          onClose={consulta.cerrarDetalle}
        />
      )}
    </PaginaConsulta>
  );
};