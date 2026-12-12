import React from 'react'

interface Props {
  variante: 'primario' | 'secundario'
  icono: React.ReactNode
  texto: string
  onClick: () => void
}

const BotonAccion: React.FC<Props> = ({ variante, icono, texto, onClick }) => (
  <button
    type="button"
    className={`accion-btn accion-btn--${variante}`}
    onClick={onClick}
  >
    {icono}
    <span>{texto}</span>
  </button>
)

export default BotonAccion