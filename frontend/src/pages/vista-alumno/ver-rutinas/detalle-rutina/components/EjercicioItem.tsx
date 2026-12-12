// EjercicioItem.tsx
import { Badge } from "../../../../../components/Badge/Badge";
import type { ItemRutina } from "../../../../../types/plan";


interface EjercicioItemProps {
  ejercicio: ItemRutina;
}

export default function EjercicioItem({ ejercicio }: EjercicioItemProps) {
  const tieneSeries = ejercicio.series != null && ejercicio.repeticiones != null;
  const tienePeso = ejercicio.pesoAnterior != null;

  return (
    <article className="detalle-rutina__ejercicio-item">
      <div className="detalle-rutina__ejercicio-main">
        <h3 className="detalle-rutina__ejercicio-nombre">
          {ejercicio.nombreEjercicio}
        </h3>

        {tieneSeries && (
          <Badge variante="neutral" tamano="normal">
            {ejercicio.series}x{ejercicio.repeticiones}
          </Badge>
        )}
        {tienePeso && (
          <Badge variante="neutral" tamano="normal">
            Peso anterior: {ejercicio.pesoAnterior} kg
          </Badge>
        )}
      </div>
    </article>
  );
}