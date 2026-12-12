import React from 'react'

import { SparklesIcon, TargetIcon, UserCheckIcon } from './iconos'
import type { FiltroEstado } from '../../hooks/useDashboardAlumnos';

interface Props {
  filtro: FiltroEstado
  conteos: { total: number; conPlan: number; sinPlan: number }
  onCambiar: (filtro: FiltroEstado) => void
}

const FiltrosEstadoAlumnos: React.FC<Props> = ({ filtro, conteos, onCambiar }) => {
  const opciones: { valor: FiltroEstado; etiqueta: string; icono: (activo: boolean) => React.ReactNode }[] = [
    { valor: 'todos', etiqueta: `Todos los Alumnos (${conteos.total})`, icono: () => <UserCheckIcon size={15} /> },
    { valor: 'activos', etiqueta: `Con Plan Activo (${conteos.conPlan})`, icono: (a) => <SparklesIcon size={14} color={a ? '#121212' : 'var(--neon-green)'} /> },
    { valor: 'inactivos', etiqueta: `Sin Plan (${conteos.sinPlan})`, icono: () => <TargetIcon size={15} /> },
  ]

  return (
    <div className="dash-filtros">
      {opciones.map((o) => {
        const activo = filtro === o.valor
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={activo}
            className={activo ? 'dash-chip dash-chip--activo' : 'dash-chip'}
            onClick={() => onCambiar(o.valor)}
          >
            {o.icono(activo)}
            {o.etiqueta}
          </button>
        )
      })}
    </div>
  )
}

export default FiltrosEstadoAlumnos