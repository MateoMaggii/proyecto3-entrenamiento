
import type { TipoFiltro } from "../hooks/useFiltrosEvolucion";
import GrupoFiltro from "./GrupoFiltro";
import BotonFiltro from "./BotonFiltro";
import type { ItemRutina } from "../../../../types/plan";

interface Props {
  rutinasDisponibles: number[];
  rutinaSeleccionada: number;
  onCambiarRutina: (rutinaNumero: number) => void;
  tipoSeleccionado: TipoFiltro;
  onCambiarTipo: (tipo: TipoFiltro) => void;
  ejerciciosFiltrados: ItemRutina[];
  ejercicioSeleccionadoId: number;
  onCambiarEjercicio: (ejercicioId: number) => void;
}

const TIPOS: { valor: TipoFiltro; etiqueta: string }[] = [
  { valor: "FUERZA", etiqueta: "Fuerza" },
  { valor: "CORE", etiqueta: "Core" },
];

export default function FiltrosEvolucion({

  tipoSeleccionado, onCambiarTipo,
  ejerciciosFiltrados, ejercicioSeleccionadoId, onCambiarEjercicio,
}: Props) {
  return (
    <div className="estadisticas__filtros-cascada">


      <GrupoFiltro etiqueta="1. Tipo de ejercicio:">
        <div className="estadisticas__filtro-opciones">
          {TIPOS.map((t) => (
            <BotonFiltro key={t.valor} activo={t.valor === tipoSeleccionado} onClick={() => onCambiarTipo(t.valor)}>
              {t.etiqueta}
            </BotonFiltro>
          ))}
        </div>
      </GrupoFiltro>

      <GrupoFiltro etiqueta="2. Ejercicio a consultar:" htmlFor="select-ejercicio">
        {ejerciciosFiltrados.length > 0 ? (
          <select
            id="select-ejercicio"
            className="estadisticas__select-ejercicio"
            value={ejercicioSeleccionadoId}
            onChange={(e) => onCambiarEjercicio(Number(e.target.value))}
          >
            {ejerciciosFiltrados.map((ej) => (
              <option key={ej.id} value={ej.ejercicioId}>
                {ej.nombreEjercicio}
              </option>
            ))}
          </select>
        ) : (
          <p className="estadisticas__filtro-vacio">No hay ejercicios para esta combinación.</p>
        )}
      </GrupoFiltro>
    </div>
  );
}