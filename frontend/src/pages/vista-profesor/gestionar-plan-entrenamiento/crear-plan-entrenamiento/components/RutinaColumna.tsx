import type { DragEvent } from "react";
import type { EjercicioPlan } from "../../../../../types/planForm";
import EjercicioRutinaItem from "./EjercicioRutinaItem";
import RutinaRequisitos from "./RutinaRequisitos";

interface Props {
  numero: number;
  ejercicios: EjercicioPlan[];
  onAgregar: (ejercicio: EjercicioPlan) => void;
  onQuitar: (ejercicioId: number) => void;
  onCambiarPeso: (ejercicioId: number, peso: number | null) => void;
}

export default function RutinaColumna({
  numero,
  ejercicios,
  onAgregar,
  onQuitar,
  onCambiarPeso,
}: Props) {
  const handleDragOver = (e: DragEvent) => e.preventDefault();

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    try {
      const data = e.dataTransfer.getData("text/plain");
      if (data) onAgregar(JSON.parse(data) as EjercicioPlan);
    } catch {
      // se ignora lo que no sea un ejercicio de la librería
    }
  };

  return (
    <div className="rutina-columna-card" onDragOver={handleDragOver} onDrop={handleDrop}>
      <div>
        <div className="rutina-columna-header">
          <h3>Rutina N° {numero}</h3>
        </div>

        {ejercicios.length === 0 ? (
          <div className="dropzone-area">Arrastre ejercicios aquí</div>
        ) : (
          <div className="rutina-columna__lista">
            {ejercicios.map((ej) => (
              <EjercicioRutinaItem
                key={ej.id}
                ejercicio={ej}
                onQuitar={() => onQuitar(ej.id)}
                onCambiarPeso={(peso) => onCambiarPeso(ej.id, peso)}
              />
            ))}
          </div>
        )}
      </div>

      <RutinaRequisitos ejercicios={ejercicios} />
    </div>
  );
}