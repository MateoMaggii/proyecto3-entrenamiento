import React from 'react'
import BadgePlan from './BadgePlan'

interface Props {
  nombre: string
  apellido: string
  dni: string
  planActivo: boolean
}

const AlumnoCardHeader: React.FC<Props> = ({ nombre, apellido, dni, planActivo }) => (
  <div className="alumno-card__header">
    <div>
      <h3 className="alumno-card__nombre">
        {nombre} {apellido}
      </h3>
      <span className="alumno-card__dni">DNI: {dni}</span>
    </div>
    <BadgePlan activo={planActivo} />
  </div>
)

export default AlumnoCardHeader