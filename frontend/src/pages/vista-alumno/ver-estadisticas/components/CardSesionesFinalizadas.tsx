
import type { ResumenPlan } from "../../../../types/evolucion";
import type { Rutina } from "../../../../types/plan";
import CardEstadistica from "./CardEstadistica";
import FilaRutinaSesiones from "./FilaRutinaSesiones";

interface Props {
  resumen: ResumenPlan;
  rutinas: Rutina[];
}

const IconoCheckSesion = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

export default function CardSesionesFinalizadas({ resumen, rutinas }: Props) {
  return (
    <CardEstadistica
      icono={<IconoCheckSesion />}
      titulo="SESIONES FINALIZADAS"
      subtitulo="Total y distribución de tus sesiones entre las rutinas"
    >
      <div className="estadisticas__sesiones-total-bloque">
        <span className="estadisticas__sesiones-numero">{resumen.sesionesFinalizadas}</span>
        <span className="estadisticas__sesiones-texto">sesiones completadas en este plan</span>
      </div>

      <div className="estadisticas__rutinas-lista">
        {resumen.porcentajePorRutina.map((item:any) => {
          const rutina = rutinas.find((r) => r.id === item.rutinaId);
          if (!rutina) return null;
          return (
            <FilaRutinaSesiones key={item.rutinaId} numeroRutina={rutina.numero} porcentaje={item.porcentaje} />
          );
        })}
      </div>
    </CardEstadistica>
  );
}