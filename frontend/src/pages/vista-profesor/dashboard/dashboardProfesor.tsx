import React from 'react'
import { DashboardHeader } from './components/dashboardHeader'
import { QuickActions } from './components/quickActions'
import './dashboard-profesor.css'
import { useDashboardAlumnos } from '../hooks/useDashboardAlumnos'
import GestionAlumnosSeccion from './components/GestionAlumnosSeccion'

interface DashboardProfesorProps {
  onNavigateToRegister: () => void
  onNavigateToCrearPlan: () => void
  onNavigateToConsulta: () => void
  onNavigateToModificar: (alumnoId: string) => void
}

export const DashboardProfesorPage: React.FC<DashboardProfesorProps> = ({
  onNavigateToRegister,
  onNavigateToCrearPlan,
  onNavigateToConsulta,
  onNavigateToModificar
}) => {
  const dash = useDashboardAlumnos()

  return (
    <div className="dashboard-profesor">
      <DashboardHeader
        titulo="Panel General de Profesor"
        subtitulo="Gestiona tus alumnos, crea planes de entrenamiento y analiza la evolución física."
      />

      <QuickActions
        onRegistrarAlumno={onNavigateToRegister}
        onCrearPlan={onNavigateToCrearPlan}
        onVerEjercicios={onNavigateToConsulta}
      />

      <GestionAlumnosSeccion
        alumnos={dash.alumnosFiltrados}
        conteos={dash.conteos}
        busqueda={dash.busqueda}
        filtro={dash.filtro}
        cargando={dash.cargando}
        error={dash.error}
        onBuscar={dash.setBusqueda}
        onCambiarFiltro={dash.setFiltro}
        onReintentar={dash.recargar}
        onEditar={onNavigateToModificar} // TODO: navegar a modificar alumno
        pagina={dash.pagina}
        totalPaginas={dash.totalPaginas}
        onCambiarPagina={dash.setPagina}
      />
    </div>
  )
}