import React from 'react'
import type { AlumnoData } from './alumnosCard'

import ListaAlumnos from './ListaAlumnos'
import SinResultados from './SinResultados'
import { LoadingSpinner } from '../../../../components/LoadingSpinner/LoadingSpinner' // ajustá la ruta
import { ErrorMessage } from '../../../../components/ErrorMessage/ErrorMessage' // ajustá la ruta
import type { FiltroEstado } from '../../hooks/useDashboardAlumnos'
import BuscadorAlumnosDashboard from './BuscadorAlumnosDashboard'
import FiltrosEstadoAlumnos from './FiltrosEstadoAlumnos'
import { SparklesIcon } from './iconos'
import { Pagination } from '../../../../components/Pagination/Pagination' // ajustá la ruta

interface Props {
  alumnos: AlumnoData[]
  conteos: { total: number; conPlan: number; sinPlan: number }
  busqueda: string
  filtro: FiltroEstado
  cargando: boolean
  error: string | null
  onBuscar: (texto: string) => void
  onCambiarFiltro: (filtro: FiltroEstado) => void
  onReintentar: () => void
  onEditar: (id: string) => void
  pagina: number
  totalPaginas: number
  onCambiarPagina: (pagina: number) => void
}

const GestionAlumnosSeccion: React.FC<Props> = ({
  alumnos, conteos, busqueda, filtro, cargando, error,
  onBuscar, onCambiarFiltro, onReintentar, onEditar,
  pagina, totalPaginas, onCambiarPagina
}) => {
  return (
    <section className="dash-seccion">
      <div className="dash-seccion__header">
        <div className="dash-seccion__titulo-grupo">
          <SparklesIcon size={22} />
          <div>
            <h2 className="dash-seccion__titulo">Gestión y Seguimiento de Alumnos</h2>
            <p className="dash-seccion__subtitulo">
              Consulta el objetivo, modifica datos o revisa el estado del plan de cada alumno.
            </p>
          </div>
        </div>

        <BuscadorAlumnosDashboard valor={busqueda} onChange={onBuscar} />
      </div>

      <FiltrosEstadoAlumnos filtro={filtro} conteos={conteos} onCambiar={onCambiarFiltro} />

      {cargando && <LoadingSpinner mensaje="Cargando alumnos..." />}
      {error && !cargando && <ErrorMessage mensaje={error} onReintentar={onReintentar} />}
      {!cargando && !error && alumnos.length === 0 && <SinResultados />}
      {!cargando && !error && alumnos.length > 0 && (
        <ListaAlumnos alumnos={alumnos} onEditar={onEditar} />
      )}
      {!cargando && !error && (
        <Pagination pagina={pagina} totalPaginas={totalPaginas} onCambiarPagina={onCambiarPagina} />
      )}
    </section>
  )
}

export default GestionAlumnosSeccion