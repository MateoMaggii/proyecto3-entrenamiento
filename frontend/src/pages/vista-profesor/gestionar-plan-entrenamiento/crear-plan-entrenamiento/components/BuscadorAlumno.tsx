import type { Alumno, AlumnoResumen } from "../../../gestionar-alumno/components-comunes/types";


interface Props {
  texto: string;
  resultados: AlumnoResumen[];
  buscando: boolean;
  onBuscar: (texto: string) => void;
  onSeleccionar: (alumno: AlumnoResumen) => void;
}

export default function BuscadorAlumno({ texto, resultados, buscando, onBuscar, onSeleccionar }: Props) {
  const hayTexto = texto.trim().length >= 2;

  return (
    <div className="buscador-alumno">
      <input
        type="search"
        className="plan-input"
        placeholder="Buscar alumno por nombre..."
        value={texto}
        onChange={(e) => onBuscar(e.target.value)}
        aria-label="Buscar alumno por nombre"
      />

      {buscando && <p className="buscador-alumno__estado">Buscando...</p>}

      {!buscando && hayTexto && resultados.length === 0 && (
        <p className="buscador-alumno__estado">No se encontraron alumnos.</p>
      )}

      {resultados.length > 0 && (
        <ul className="buscador-alumno__lista" role="listbox">
          {resultados.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                className="buscador-alumno__opcion"
                onClick={() => onSeleccionar(a)}
              >
                {a.nombre} {a.apellido}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}