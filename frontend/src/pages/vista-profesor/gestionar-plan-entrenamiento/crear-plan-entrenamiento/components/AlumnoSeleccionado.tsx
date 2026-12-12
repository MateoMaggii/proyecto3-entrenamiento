import type { Alumno, AlumnoResumen } from "../../../gestionar-alumno/components-comunes/types";


interface Props {
  alumno: AlumnoResumen;
  onCambiar: () => void;
}

export default function AlumnoSeleccionado({ alumno, onCambiar }: Props) {
  return (
    <div className="alumno-seleccionado">
      <div>
        <p className="alumno-seleccionado__nombre">
          {alumno.nombre} {alumno.apellido}
        </p>
        <p className="alumno-seleccionado__objetivo">
          <span className="plan-card__etiqueta">Objetivos</span> {alumno.objetivos}
        </p>
      </div>
      <button type="button" className="btn-secundario" onClick={onCambiar}>
        Cambiar
      </button>
    </div>
  );
}