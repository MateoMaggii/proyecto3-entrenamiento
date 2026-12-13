import { useEffect, useMemo, useState } from 'react'
import type { AlumnoData } from '../dashboard/components/alumnosCard'
import { dashboardApi } from '../dashboard/services/dashboardApi'


export type FiltroEstado = 'todos' | 'activos' | 'inactivos'

export function useDashboardAlumnos() {
  const [alumnos, setAlumnos] = useState<AlumnoData[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<FiltroEstado>('todos')
  const [pagina, setPagina] = useState(1)
  
  const cargar = async () => {
    try {
      setCargando(true)
      setError(null)
      setAlumnos(await dashboardApi.getAlumnos())
    } catch {
      setError('No se pudieron cargar los alumnos. Intentá nuevamente.')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  const conteos = useMemo(() => {
    const conPlan = alumnos.filter((a) => a.planActivo).length
    return { total: alumnos.length, conPlan, sinPlan: alumnos.length - conPlan }
  }, [alumnos])

  const alumnosFiltrados = useMemo(() => {
    const t = busqueda.trim().toLowerCase()
    return alumnos.filter((a) => {
      const coincide =
        `${a.nombre} ${a.apellido}`.toLowerCase().includes(t) || a.dni.includes(busqueda.trim())
      if (filtro === 'activos') return coincide && a.planActivo
      if (filtro === 'inactivos') return coincide && !a.planActivo
      return coincide
    })
  }, [alumnos, busqueda, filtro])

  const totalPaginas = Math.ceil(alumnosFiltrados.length / POR_PAGINA)
  const alumnosPagina = alumnosFiltrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  // Al buscar o cambiar de filtro se vuelve a la primera página
  const buscar = (texto: string) => {
    setBusqueda(texto)
    setPagina(1)
  }

  const cambiarFiltro = (nuevo: FiltroEstado) => {
    setFiltro(nuevo)
    setPagina(1)
  }

  return {
    alumnosFiltrados: alumnosPagina,
    conteos, busqueda, setBusqueda: buscar, filtro, setFiltro: cambiarFiltro,
    pagina, totalPaginas, setPagina,
    cargando, error, recargar: cargar,
  }
}
const POR_PAGINA = 4