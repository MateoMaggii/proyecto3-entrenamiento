import { CheckIcon, XIcon } from "../../../../../components/Icons";
import type { EjercicioHistorial } from "../types/historial.types";

interface EjercicioHistorialItemProps {
  ejercicio: EjercicioHistorial;
}

export default function EjercicioHistorialItem({
  ejercicio,
}: EjercicioHistorialItemProps) {
  const categoriaLower = ejercicio.categoria.toLowerCase();
  const esFuerzaOCore = categoriaLower === "core" || categoriaLower === "fuerza";
  const esOpcional = categoriaLower === "cardio" || categoriaLower === "estiramiento";

  return (
    <div
      className={`historial__ejercicio-item ${
        !ejercicio.completado ? "historial__ejercicio-item--no-realizado" : ""
      }`}
    >
      <div className="historial__ejercicio-cabecera">
        <div className="historial__ejercicio-nombre-col">
          <div className="historial__ejercicio-nombre-row">
            <span className="historial__ejercicio-nombre">{ejercicio.nombre}</span>
            {esOpcional && <span className="historial__tag-opcional">Opcional</span>}
          </div>
          {ejercicio.series && (
            <span className="historial__ejercicio-series">{ejercicio.series}</span>
          )}
        </div>
        <span
          className={`historial__ejercicio-categoria historial__ejercicio-categoria--${categoriaLower}`}
        >
          {ejercicio.categoria.toUpperCase()}
        </span>
      </div>

      <div className="historial__ejercicio-stats">
        {esFuerzaOCore && (
          <>
            <div className="historial__stat-pildora">
              <span className="historial__stat-label">Peso:</span>
              <span className="historial__stat-valor">{ejercicio.peso || "-"}</span>
            </div>
            <div className="historial__stat-pildora">
              <span className="historial__stat-label">Reps:</span>
              <span className="historial__stat-valor">{ejercicio.repeticiones || "-"}</span>
            </div>
          </>
        )}

        {ejercicio.completado ? (
          <div className="historial__stat-check historial__stat-check--realizado">
            <CheckIcon size={14} aria-hidden="true" />
            <span>Realizado</span>
          </div>
        ) : (
          <div className="historial__stat-check historial__stat-check--no-realizado">
            <XIcon size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>No realizado</span>
          </div>
        )}
      </div>
    </div>
  );
}