import React from 'react';
import { Badge } from '../../../../components/Badge/Badge';
import { CheckIcon, TargetIcon } from './Icons';
import { OBJETIVOS_ALUMNO } from './types';
import type { ObjetivoAlumno } from './types';

interface SelectorObjetivosProps {
  seleccionados: ObjetivoAlumno[];
  onToggle: (objetivo: ObjetivoAlumno) => void;
  error?: string;
  ayuda?: string;
  disabled?: boolean;
}

export const SelectorObjetivos: React.FC<SelectorObjetivosProps> = ({
  seleccionados,
  onToggle,
  error,
  ayuda = 'Podés seleccionar uno o más objetivos informativos para el alumno.',
  disabled = false,
}) => (
  <section className="gestionar-alumno-seccion">
    <h3 className="gestionar-alumno-seccion-titulo">
      <TargetIcon size={16} />
      Objetivos del alumno *
    </h3>
    <p className="gestionar-alumno-seccion-ayuda">{ayuda}</p>

    <div className="selector-objetivos__grilla">
      {OBJETIVOS_ALUMNO.map((objetivo) => {
        const activo = seleccionados.includes(objetivo);
        return (
          <button
            key={objetivo}
            type="button"
            disabled={disabled}
            aria-pressed={activo}
            className={`selector-objetivos__chip ${
              activo ? 'selector-objetivos__chip--activo' : ''
            }`}
            onClick={() => onToggle(objetivo)}
          >
            <span className="selector-objetivos__check" aria-hidden="true">
              {activo && <CheckIcon size={12} />}
            </span>
            <span>{objetivo}</span>
          </button>
        );
      })}
    </div>

    <div className="selector-objetivos__pie">
      {error && <span className="campo__error">{error}</span>}
      {seleccionados.length > 0 && (
        <Badge variante="exito" tamano="chico">
          {seleccionados.length} objetivo
          {seleccionados.length > 1 ? 's' : ''} seleccionado
          {seleccionados.length > 1 ? 's' : ''}
        </Badge>
      )}
    </div>
  </section>
);
