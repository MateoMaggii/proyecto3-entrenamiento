import type { TipoEjercicio } from "../../../../../types/exercise";
import type { EjercicioPlan } from "../../../../../types/planForm";
import BuscadorEjercicio from "./BuscadorEjercicio";
import EjercicioLibreriaCard from "./EjercicioLibreriaCard";
import FiltroTipoEjercicio from "./FiltroTipoEjercicio";


interface Props {
  ejercicios: EjercicioPlan[];
  busqueda: string;
  tipoActivo: TipoEjercicio | null;
  onBuscar: (texto: string) => void;
  onCambiarTipo: (tipo: TipoEjercicio | null) => void;
}

export function LibreriaEjerciciosPanel({
  ejercicios, busqueda, tipoActivo, onBuscar, onCambiarTipo,
}: Props) {
  return (
    <aside className="libreria-panel">
      <h2>Librería de Ejercicios</h2>
      <BuscadorEjercicio valor={busqueda} onChange={onBuscar} />


      <div className="libreria-lista">
        {ejercicios.length === 0 ? (
          <p className="libreria-vacio">No se encontraron ejercicios.</p>
        ) : (
          ejercicios.map((ej) => <EjercicioLibreriaCard key={ej.id} ejercicio={ej} />)
        )}
      </div>
    </aside>
  );
}