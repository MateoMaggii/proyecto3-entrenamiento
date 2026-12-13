import { useState } from 'react'
import type { Exercise } from '../../../types/exercise'
import type { TabId } from '../types'

export function useNavegacionProfesor() {
  const [tabActiva, setTabActiva] = useState<TabId>('dashboard')
  const [ejercicioEnEdicion, setEjercicioEnEdicion] = useState<Exercise | null>(null)
  const [nombrePrecargado, setNombrePrecargado] = useState('')
  const [alumnoAEditarId, setAlumnoAEditarId] = useState('')

  const subirAlInicio = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const irARegistrarEjercicio = (nombre?: string) => {
    setNombrePrecargado(nombre?.trim() ?? '')
    setEjercicioEnEdicion(null)
    setTabActiva('registro')
    subirAlInicio()
  }

  const irAModificarAlumno = (alumnoId?: string) => {
    setAlumnoAEditarId(alumnoId ?? '')
    setTabActiva('modificar-alumno')
    if (alumnoId) subirAlInicio()
  }

  const iniciarEdicion = (ejercicio: Exercise) => {
    setEjercicioEnEdicion(ejercicio)
    setTabActiva('edicion')
    subirAlInicio()
  }

  // Cancelar o terminar un registro o una edición de ejercicio
  const volverAConsulta = () => {
    setEjercicioEnEdicion(null)
    setNombrePrecargado('')
    setTabActiva('consulta')
  }

  // Clic en una pestaña del header: algunas limpian el estado previo
  const seleccionarTab = (tab: TabId) => {
    if (tab === 'registro') return irARegistrarEjercicio()
    if (tab === 'modificar-alumno') return irAModificarAlumno()
    setTabActiva(tab)
  }

  return {
    tabActiva, ejercicioEnEdicion, nombrePrecargado, alumnoAEditarId,
    irA: setTabActiva, seleccionarTab,
    irARegistrarEjercicio, irAModificarAlumno, iniciarEdicion, volverAConsulta,
  }
}

export type NavegacionProfesor = ReturnType<typeof useNavegacionProfesor>