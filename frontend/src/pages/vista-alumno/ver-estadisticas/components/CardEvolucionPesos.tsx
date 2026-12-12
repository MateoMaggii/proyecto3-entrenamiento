
import { useFiltrosEvolucion } from "../hooks/useFiltrosEvolucion";
import CardEstadistica from "./CardEstadistica";
import FiltrosEvolucion from "./FiltrosEvolucion";
import BadgePR from "./BadgePR";
import VariacionPesos from "./VariacionPesos";
import type { EvolucionEjercicio } from "../../../../types/evolucion";
import type { Rutina } from "../../../../types/plan";
import GraficoEvolucion from "./GraficoEvolucion";

interface Props {
  rutinas: Rutina[];
  pesos: EvolucionEjercicio[];
}

const IconoTendencia = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

export default function CardEvolucionPesos({ rutinas, pesos }: Props) {
  const filtros = useFiltrosEvolucion(rutinas, pesos);

  return (
    <CardEstadistica
      icono={<IconoTendencia />}
      titulo="EVOLUCIÓN DE PESOS"
      subtitulo="Filtrá por rutina, tipo y ejercicio para consultar tu progreso y PR"
      modificador="evolucion"
    >
      <FiltrosEvolucion
        rutinasDisponibles={filtros.rutinasDisponibles}
        rutinaSeleccionada={filtros.rutinaSeleccionada}
        onCambiarRutina={filtros.cambiarRutina}
        tipoSeleccionado={filtros.tipo}
        onCambiarTipo={filtros.cambiarTipo}
        ejerciciosFiltrados={filtros.ejerciciosFiltrados}
        ejercicioSeleccionadoId={filtros.ejercicioActivo?.ejercicioId ?? 0}
        onCambiarEjercicio={filtros.cambiarEjercicio}
      />

      {filtros.evolucionActiva ? (
        <div className="estadisticas__evolucion-detalle">
          <BadgePR
            peso={filtros.evolucionActiva.recordPersonalPR}
            fecha={filtros.evolucionActiva.fechaPR}
            nombreEjercicio={filtros.evolucionActiva.nombreEjercicio}
          />
          <GraficoEvolucion puntos={filtros.evolucionActiva.historial} />
          <VariacionPesos evolucion={filtros.evolucionActiva} />
        </div>
      ) : (
        filtros.ejercicioActivo && (
          <p className="estadisticas__sin-registros">
            Todavía no registraste cargas para este ejercicio.
          </p>
        )
      )}
    </CardEstadistica>
  );
}