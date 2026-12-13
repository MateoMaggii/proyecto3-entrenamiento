import type { Exercise } from '../../../types/exercise'
import { useExercises } from '../../../context/ExerciseContext'
import { LoadingSpinner } from '../../../components/LoadingSpinner/LoadingSpinner'
import { ErrorMessage } from '../../../components/ErrorMessage/ErrorMessage'
import { ConsultarEjercicio } from '../gestionar-ejercicio/consultar-ejercicio/components/ExerciseConsult'

interface Props {
  onEliminar: (id: number) => Promise<void>
  onEditar: (ejercicio: Exercise) => void
  onRegistrar: (nombreInicial?: string) => void
}

export default function ConsultaEjerciciosSeccion({ onEliminar, onEditar, onRegistrar }: Props) {
  const { cargando, error, recargar } = useExercises()

  if (cargando)
    return (
      <div className="seccion-estado">
        <LoadingSpinner mensaje="Cargando ejercicios..." />
      </div>
    )

  if (error)
    return (
      <div className="seccion-estado">
        <ErrorMessage mensaje={error} onReintentar={recargar} />
      </div>
    )

  return (
    <ConsultarEjercicio
      onDeleteExercise={onEliminar}
      onSelectForEdit={onEditar}
      onNavigateToRegister={onRegistrar}
    />
  )
}