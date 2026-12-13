import type { Exercise } from '../../../types/exercise'
import { useExercises } from '../../../context/ExerciseContext'
import type { NavegacionProfesor } from './useNavegacionProfesor'

interface Params {
  nav: NavegacionProfesor
  mostrarToast: (mensaje: string) => void
}

export function useGestionEjercicios({ nav, mostrarToast }: Params) {
  const { exercises, crearEjercicio, actualizarEjercicio, eliminarEjercicio } = useExercises()

  // Si falla, el error sube hasta CrearEjercicio (BusinessRuleAlert)
  const crear = async (nuevo: Parameters<typeof crearEjercicio>[0]) => {
    await crearEjercicio(nuevo)
    mostrarToast(`¡Ejercicio "${nuevo.nombre}" registrado exitosamente!`)
    nav.volverAConsulta()
  }

  const actualizar = async (ejercicio: Exercise) => {
    try {
      await actualizarEjercicio(Number(ejercicio.id), ejercicio)
      mostrarToast(`¡Ejercicio "${ejercicio.nombre}" actualizado con éxito!`)
      nav.volverAConsulta()
    } catch {
      mostrarToast('Error al actualizar el ejercicio')
    }
  }

  // Si falla, el error sube a la pantalla (igual que antes)
  const eliminar = async (id: number) => {
    const aEliminar = exercises.find((e) => Number(e.id) === id)
    await eliminarEjercicio(id)
    if (Number(nav.ejercicioEnEdicion?.id) === id) nav.volverAConsulta()
    if (aEliminar) mostrarToast(`Ejercicio "${aEliminar.nombre}" eliminado.`)
  }

  return { crear, actualizar, eliminar }
}