import React from 'react'
import { IconoCalendario } from './iconosAlumnoCard'

interface Props {
  fecha: string
}

const VencimientoPlan: React.FC<Props> = ({ fecha }) => (
  <div className="alumno-vencimiento">
    <span className="alumno-vencimiento__icono">
      <IconoCalendario />
    </span>
    <span className="alumno-vencimiento__etiqueta">Vencimiento:</span>
    <span className="alumno-vencimiento__fecha">{fecha}</span>
  </div>
)

export default VencimientoPlan