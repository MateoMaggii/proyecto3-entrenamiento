import React, { useState } from 'react'
import type { Exercise } from '../../../../../types/exercise'
import { Button } from '../../../../../components/Button/Button'
import { ConfirmDialog } from '../../../../../components/ConfirmDialog/ConfirmDialog'
import { TrashIcon } from '../../../../../components/Icons'
import { BusinessRuleAlert } from '../../../../../components/BusinessRuleAlert/businessRuleAlert'

interface ExerciseDeleteActionProps {
  exercise: Exercise
  onConfirmDelete: (id: number) => void | Promise<void> 
  // Permite adaptar el botón visualmente según dónde se use
  variant?: 'icon' | 'text' | 'outline'
  className?: string
}

export const ExerciseDeleteAction: React.FC<ExerciseDeleteActionProps> = ({
  exercise,
  onConfirmDelete,
  variant = 'text',
  className = ''
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [errorRegla, setErrorRegla] = useState<string | null>(null)

  const handleConfirm = async () => {
    setIsDialogOpen(false)
    try {
      await onConfirmDelete(exercise.id)
    } catch (error: any) {
      setErrorRegla(error.message || 'No se pudo eliminar el ejercicio.')
    }
  }

  return (
    <>
      {variant === 'icon' && (
        <Button
          type="button"
          variante="eliminar"
          className={className}
          onClick={() => setIsDialogOpen(true)}
          icono={<TrashIcon size={16} />}
          title="Eliminar ejercicio"
        />
      )}

      {variant === 'text' && (
        <Button
          type="button"
          variante="eliminar"
          className={className}
          onClick={() => setIsDialogOpen(true)}
          icono={<TrashIcon size={16} />}
        >
          Eliminar
        </Button>
      )}

      {variant === 'outline' && (
        <Button
          type="button"
          variante="secundario"
          className={`btn-danger-outline ${className}`}
          onClick={() => setIsDialogOpen(true)}
          icono={<TrashIcon size={16} />}
        >
          Eliminar
        </Button>
      )}

      <ConfirmDialog
        abierto={isDialogOpen}
        titulo="¿Eliminar el ejercicio?"
        mensaje={`¿Estás seguro de que deseas eliminar "${exercise.nombre}"? Esta acción no se puede deshacer.`}
        textoConfirmar="Eliminar"
        variante="eliminar"
        onConfirmar={handleConfirm}
        onCancelar={() => setIsDialogOpen(false)}
      />
      {errorRegla && (
        <BusinessRuleAlert
          modal
          titulo="No se puede eliminar el ejercicio"
          mensaje={errorRegla}
          variante="aviso"
          onCerrar={() => setErrorRegla(null)}
        />
      )}
    </>
  )
}