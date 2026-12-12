import type { Alumno, AlumnoResumen } from "../../../gestionar-alumno/components-comunes/types";
import AlumnoSeleccionado from "./AlumnoSeleccionado";
import BuscadorAlumno from "./BuscadorAlumno";


interface Props {
  alumno: AlumnoResumen | null;
  texto: string;
  resultados: AlumnoResumen[];
  buscando: boolean;
  error?: string;
  onBuscar: (texto: string) => void;
  onSeleccionar: (alumno: AlumnoResumen) => void;
  onCambiar: () => void;
}

export default function SeleccionAlumnoCard({
  alumno, texto, resultados, buscando, error, onBuscar, onSeleccionar, onCambiar,
}: Props) {
  return (
    <section className="plan-card">
      <h2 className="plan-card__titulo">Alumno</h2>
      {alumno ? (
        <AlumnoSeleccionado alumno={alumno} onCambiar={onCambiar} />
      ) : (
        <BuscadorAlumno
          texto={texto}
          resultados={resultados}
          buscando={buscando}
          onBuscar={onBuscar}
          onSeleccionar={onSeleccionar}
        />
      )}
      {error && <p className="plan-card__error">{error}</p>}
    </section>
  );
}