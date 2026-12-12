import React from 'react'

interface Props {
  icono: React.ReactNode
  etiqueta: string
  valor: string
  destacado?: boolean // el ícono va en verde neón
}

const DetalleAlumno: React.FC<Props> = ({ icono, etiqueta, valor, destacado = false }) => (
  <div className="alumno-detalle">
    <span className={destacado ? 'alumno-detalle__icono alumno-detalle__icono--destacado' : 'alumno-detalle__icono'}>
      {icono}
    </span>
    <div>
      <span className="alumno-detalle__etiqueta">{etiqueta}:</span>
      <span className="alumno-detalle__valor">{valor}</span>
    </div>
  </div>
)

export default DetalleAlumno