// ListaRutinas.tsx
import type { Rutina } from "../../../../../types/plan";
import CardRutina from "./CardRutina";

interface ListaRutinasProps {
  rutinas: Rutina[];
  onSeleccionarRutina: (id: number) => void;
}

export default function ListaRutinas({
  rutinas,
  onSeleccionarRutina,
}: ListaRutinasProps) {
  return (
    <section
      className="ver-rutinas__lista"
      aria-label="Listado de rutinas del plan activo"
    >
      {rutinas.map((rutina) => (
        <CardRutina
          key={rutina.id}
          rutina={rutina}
          onSeleccionar={onSeleccionarRutina}
        />
      ))}
    </section>
  );
}

