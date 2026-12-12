import type { GruposTrabajados } from "../../../../types/evolucion";
import CardEstadistica from "./CardEstadistica";
import FilaGrupoMuscular from "./FilaGrupoMuscular";


interface Props {
  grupos: GruposTrabajados;
}

const IconoMusculo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 4v16" /><path d="M18 4v16" /><path d="M2 7v10" /><path d="M22 7v10" /><path d="M6 12h12" />
  </svg>
);

export default function CardGruposMusculares({ grupos }: Props) {
  const sinSesiones = grupos.trabajados.length === 0;

  return (
    <CardEstadistica
      icono={<IconoMusculo />}
      titulo="GRUPOS MUSCULARES TRABAJADOS"
      subtitulo="Distribución del trabajo según los ejercicios de tus sesiones finalizadas"
    >
      {sinSesiones ? (
        <p className="estadisticas__sin-registros">
          Todavía no finalizaste sesiones con cargas registradas.
        </p>
      ) : (
        <>
          <div className="estadisticas__grupos-lista">
            {grupos.distribucion.map((item:any) => (
              <FilaGrupoMuscular key={item.grupo} grupo={item.grupo} porcentaje={item.porcentaje} />
            ))}
          </div>
          <p className="estadisticas__card-subtitulo">
            Cubriste el {Math.round(grupos.porcentaje)}% de los grupos musculares de tu plan.
          </p>
        </>
      )}
    </CardEstadistica>
  );
}