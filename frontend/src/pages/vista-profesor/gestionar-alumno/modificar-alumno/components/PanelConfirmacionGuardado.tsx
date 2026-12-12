import React from 'react';
import { CheckIcon } from '../../components-comunes/Icons';
import type { Alumno } from '../../components-comunes/types';

interface PanelConfirmacionGuardadoProps {
  alumno: Alumno;
}

export const PanelConfirmacionGuardado: React.FC<
  PanelConfirmacionGuardadoProps
> = ({ alumno }) => (
  <section className="panel-confirmacion-guardado" aria-live="polite">
    <div className="panel-confirmacion-guardado__icono" aria-hidden="true">
      <CheckIcon size={20} />
    </div>
    <div>
      <div className="panel-confirmacion-guardado__titulo">
        Cambios guardados
      </div>
      <div className="panel-confirmacion-guardado__detalle">
        {alumno.apellido}, {alumno.nombre} · DNI: {alumno.dni} · {alumno.correo}
      </div>
    </div>
  </section>
);
