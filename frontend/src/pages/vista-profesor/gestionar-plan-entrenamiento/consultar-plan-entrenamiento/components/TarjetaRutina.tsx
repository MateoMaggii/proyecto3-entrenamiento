import type { Rutina } from '../../../../../types/plan';
import { TablaEjerciciosRutina } from './TablaEjerciciosRutina';

interface Props {
  rutina: Rutina;
}

export const TarjetaRutina = ({ rutina }: Props) => {
  return (
    <div className="tarjeta-rutina">
      <div className="tarjeta-rutina__cabecera">
        Rutina {rutina.numero}
      </div>
      <div className="tarjeta-rutina__contenido">
        <TablaEjerciciosRutina items={rutina.items} />
      </div>
    </div>
  );
};