import React from 'react'
import { 
  DumbbellIcon, ShieldZapIcon 
} from '../../../../components/Icons'
import { GrupoMuscular, TipoEjercicio } from '../../../../types/exercise'

interface ExerciseSelectorsProps {
  tipoEjercicio: TipoEjercicio
  onChangeTipo: (tipo: TipoEjercicio) => void
  grupoMuscular: GrupoMuscular[]                  // ← Ahora es un array
  onToggleGrupo: (grupo: GrupoMuscular) => void   // ← Ahora es toggle
  errorTipoEjercicio?: string
  errorGrupoMuscular?: string
}

export const ExerciseSelectors: React.FC<ExerciseSelectorsProps> = ({
  tipoEjercicio, 
  onChangeTipo, 
  grupoMuscular, 
  onToggleGrupo,
  errorTipoEjercicio,
  errorGrupoMuscular
}) => {
  
  const getTypeIcon = (typeId: TipoEjercicio) => {
    switch (typeId) {
      case 'CORE': return <ShieldZapIcon size={20} />
      case 'FUERZA': return <DumbbellIcon size={20} />
      default: return <DumbbellIcon size={20} />
    }
  }

  return (
    <>
      {/* TIPO DE EJERCICIO (Se mantiene igual, selección única) */}
      <div className="form-group">
        <label className="field-label">
          <span>Tipo de Ejercicio *</span>
        </label>
        <div className="type-chips-grid">
          {Object.values(TipoEjercicio).map((tipo) => {
            const isActive = tipoEjercicio === tipo
            return (
              <button
                key={tipo}
                type="button"
                className={`type-chip ${isActive ? 'active' : ''}`}
                onClick={() => onChangeTipo(tipo)}
                title={tipo}
              >
                <div className="chip-icon">{getTypeIcon(tipo)}</div>
                <div className="chip-label">{tipo}</div>
              </button>
            )
          })}
        </div>
        {errorTipoEjercicio && <span className="campo__error" style={{ color: 'var(--color-rojo-bordo)', fontSize: '0.8rem' }}>{errorTipoEjercicio}</span>}
      </div>

      {/* GRUPO MUSCULAR (Ahora es múltiple con checkbox) */}
      <div className="form-group">
        <label className="field-label">
          <span>Grupo Muscular *</span>
        </label>
        <div className="muscle-grid">
          {Object.values(GrupoMuscular).map((grupo) => {
            const isActive = grupoMuscular.includes(grupo)
            return (
              <label
                key={grupo}
                className={`muscle-chip ${isActive ? 'active' : ''}`}
                style={{ cursor: 'pointer' }}
              >
                {/* Input oculto que hace la magia del checkbox */}
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={() => onToggleGrupo(grupo)}
                  style={{ display: 'none' }}
                />
                
                {/* Cuadradito del checkbox dibujado a mano */}
                <span className="muscle-checkbox-box">
                  {isActive && (
                    <svg viewBox="0 0 12 10" width="10" height="10" fill="none">
                      <path d="M1 5L4.5 8.5L11 1.5" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </span>
                
                <span>{grupo}</span>
              </label>
            )
          })}
        </div>
        {errorGrupoMuscular && <span className="campo__error" style={{ color: 'var(--color-rojo-bordo)', fontSize: '0.8rem' }}>{errorGrupoMuscular}</span>}
      </div>
    </>
  )
}