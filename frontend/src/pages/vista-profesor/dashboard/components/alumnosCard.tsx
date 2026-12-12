import React from 'react'
import AlumnoCardHeader from './alumno-card/AlumnoCardHeader'
import DetalleAlumno from './alumno-card/DetalleAlumno'
import VencimientoPlan from './alumno-card/VencimientoPlan'
import AlumnoCardAcciones from './alumno-card/AlumnoCardAcciones'
import { IconoObjetivo, IconoPlan } from './alumno-card/iconosAlumnoCard'
import './alumno-card/alumno-card.css'

export interface AlumnoData {
  id: string
  nombre: string
  apellido: string
  dni: string
  objetivo: string
  planActivo: boolean
  nombrePlan?: string
  fechaFinPlan?: string
}

interface StudentSummaryCardProps {
  alumno: AlumnoData
  onEditar: (id: string) => void
}

export const StudentSummaryCard: React.FC<StudentSummaryCardProps> = ({ alumno, onEditar }) => {
  return (
    <article className="alumno-card">
      <div>
        <AlumnoCardHeader
          nombre={alumno.nombre}
          apellido={alumno.apellido}
          dni={alumno.dni}
          planActivo={alumno.planActivo}
        />

        <div className="alumno-card__detalles">
          <DetalleAlumno
            icono={<IconoObjetivo />}
            etiqueta="Objetivo"
            valor={alumno.objetivo}
            destacado
          />
          <DetalleAlumno
            icono={<IconoPlan />}
            etiqueta="Plan Actual"
            valor={alumno.planActivo ? alumno.nombrePlan ?? '' : 'Sin Plan Asignado'}
          />
          {alumno.planActivo && alumno.fechaFinPlan && (
            <VencimientoPlan fecha={alumno.fechaFinPlan} />
          )}
        </div>
      </div>

      <AlumnoCardAcciones onEditar={() => onEditar(alumno.id)} />
    </article>
  )
}