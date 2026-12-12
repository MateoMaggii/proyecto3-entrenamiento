import React from 'react'
import { StudentSummaryCard, type AlumnoData } from './alumnosCard'

interface Props {
  alumnos: AlumnoData[]
  onEditar: (id: string) => void
}

const ListaAlumnos: React.FC<Props> = ({ alumnos, onEditar }) => (
  <div className="dash-lista">
    {alumnos.map((alumno) => (
      <StudentSummaryCard key={alumno.id} alumno={alumno} onEditar={onEditar} />
    ))}
  </div>
)

export default ListaAlumnos