import React from 'react'
import { IconoEditar } from './iconosAlumnoCard'

interface Props {
  onEditar: () => void
}

const AlumnoCardAcciones: React.FC<Props> = ({ onEditar }) => (
  <div className="alumno-card__acciones">
    <button type="button" className="alumno-card__btn" onClick={onEditar}>
      <IconoEditar />
      <span>Editar ALUMNO</span>
    </button>
  </div>
)

export default AlumnoCardAcciones