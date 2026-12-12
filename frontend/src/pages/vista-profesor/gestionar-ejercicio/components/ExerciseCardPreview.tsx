import React from 'react'
import { MoveIcon, SparklesIcon } from '../../../../components/Icons'
import type { GrupoMuscular, TipoEjercicio } from '../../../../types/exercise'

interface ExerciseCardPreviewProps {
  nombre: string
  observacion: string
  imagenUrl: string
  grupoMuscular: GrupoMuscular[]
  tipoEjercicio: TipoEjercicio
}

export const ExerciseCardPreview: React.FC<ExerciseCardPreviewProps> = ({
  nombre,
  observacion,
  imagenUrl,
  grupoMuscular,
  tipoEjercicio,
}) => {
  const cardTheme: 'light' | 'dark' = 'light'

  const displayName = nombre.trim() ? nombre : 'Sentadilla con barra'
  const displayImage = imagenUrl.trim() ? imagenUrl : '/exercise-example.png'

  console.log('Imagen recibida en Preview:', imagenUrl.substring(0, 50)) 
  
  const formatTipo = (tipo: string) => {
    if (!tipo) return ''
    return tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase()
  }

  return (
    <div className="preview-wrapper">
      <div className="preview-header">
        <h3>
          <SparklesIcon size={20} color="var(--neon-green)" />
          Vista Previa de la Ficha
        </h3>
      </div>

      <div
        className="exercise-card-replica"
        style={{
          backgroundColor: cardTheme === 'light' ? '#FFFFFF' : '#171717',
          color: cardTheme === 'light' ? '#111111' : '#FFFFFF',
          borderColor: cardTheme === 'light' ? '#e2e8f0' : 'rgba(110, 139, 126, 0.4)',
        }}
      >
        <div
          className="card-icon-top-right"
          title="Mover o reordenar ejercicio"
          style={{ color: cardTheme === 'light' ? '#64748b' : '#6E8B7E' }}
        >
          <MoveIcon size={18} />
        </div>

        <div className="card-image-container">
          <img
            src={displayImage}
            alt={displayName}
            onError={(e) => {
              const target = e.currentTarget
              if (target.src !== window.location.origin + '/exercise-example.png') {
                target.src = '/exercise-example.png'
              }
            }}
          />
        </div>

        <div
          className="card-title font-colvetica"
          style={{ color: cardTheme === 'light' ? '#1a1a1a' : '#FFFFFF' }}
        >
          {displayName}
        </div>
      </div>

      <div className="preview-card-meta">
        <div className="meta-row">
          <span className="meta-label">Tipo de Ejercicio</span>
          <span className="meta-value">{formatTipo(tipoEjercicio)}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Grupo Muscular</span>
          <span className="meta-value" style={{ textAlign: 'right', wordBreak: 'break-word' }}>
            {grupoMuscular.length > 0 
              ? grupoMuscular.join(', ') 
              : 'Sin asignar'}
          </span>
        </div>

        {observacion.trim() ? (
          <div>
            <span className="meta-label" style={{ display: 'block', marginTop: '0.6rem' }}>
              Observación / Técnica:
            </span>
            <div className="observation-box">{observacion}</div>
          </div>
        ) : (
          <div style={{ marginTop: '0.6rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Sin observaciones técnicas aún.
          </div>
        )}
      </div>
    </div>
  )
}