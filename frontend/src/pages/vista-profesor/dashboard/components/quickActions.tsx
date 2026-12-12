import React from 'react'
import QuickActionsTitulo from './quick-actions/QuickActionsTitulo'
import BotonAccion from './quick-actions/BotonAccion'
import {
  IconoRegistrarAlumno,
  IconoCrearPlan,
  IconoLibreria,
} from './quick-actions/iconosQuickActions'
import './quick-actions/quick-actions.css'

interface QuickActionsProps {
  onRegistrarAlumno: () => void
  onCrearPlan: () => void
  onVerEjercicios: () => void
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onRegistrarAlumno,
  onCrearPlan,
  onVerEjercicios,
}) => {
  return (
    <section className="quick-actions">
      <QuickActionsTitulo texto="Acciones Rápidas del Profesor:" />

      <div className="quick-actions__botones">
        <BotonAccion
          variante="primario"
          icono={<IconoRegistrarAlumno />}
          texto="+ Registrar Alumno"
          onClick={onRegistrarAlumno}
        />
        <BotonAccion
          variante="primario"
          icono={<IconoCrearPlan />}
          texto="+ Crear Plan de Entrenamiento"
          onClick={onCrearPlan}
        />
        <BotonAccion
          variante="secundario"
          icono={<IconoLibreria />}
          texto="Librería de Ejercicios"
          onClick={onVerEjercicios}
        />
      </div>
    </section>
  )
}