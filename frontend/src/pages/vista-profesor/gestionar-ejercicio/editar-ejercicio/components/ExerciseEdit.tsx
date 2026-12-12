import React, { useState } from 'react'
import type { Exercise, GrupoMuscular } from '../../../../../types/exercise'
import { Button } from '../../../../../components/Button/Button'
import { ConfirmDialog } from '../../../../../components/ConfirmDialog/ConfirmDialog'
import { ArrowLeftIcon, TrashIcon } from '../../../../../components/Icons'
import { ExerciseForm } from '../../components/ExerciseForm'
import type { ExerciseFormValues } from '../../components/ExerciseForm'
import { ExerciseCardPreview } from '../../components/ExerciseCardPreview'
import { BusinessRuleAlert } from '../../../../../components/BusinessRuleAlert/businessRuleAlert'
import { useReglaDeNegocio } from '../../../../../hooks/useReglaDeNegocio'

interface ExerciseEditProps {
  exercise: Exercise
  onUpdateExercise: (updated: Exercise) => void | Promise<void>
  onCancel: () => void
  onDelete: (id: number) => void | Promise<void>
}

export const ExerciseEdit: React.FC<ExerciseEditProps> = ({
  exercise, onUpdateExercise, onCancel, onDelete,
}) => {
  const [formValues, setFormValues] = useState<ExerciseFormValues>({
    nombre: exercise.nombre,
    observacion: exercise.observacion,
    imagenUrl: exercise.imagenUrl,
    grupoMuscular: exercise.grupoMuscular ?? [],
    tipoEjercicio: exercise.tipoEjercicio,
  })

  const [errorNombre, setErrorNombre] = useState('')
  const [errorTipoEjercicio, setErrorTipoEjercicio] = useState('')
  const [errorGrupoMuscular, setErrorGrupoMuscular] = useState('')
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const { regla, manejar, limpiar } = useReglaDeNegocio()

  // --- Campos string (nombre, observacion, imagenUrl, tipoEjercicio) ---
  const handleFormChange = (field: keyof ExerciseFormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }))

    if (field === 'nombre' && errorNombre && value.trim()) setErrorNombre('')
    if (field === 'tipoEjercicio' && errorTipoEjercicio && value.trim()) setErrorTipoEjercicio('')
    if (regla) limpiar()
  }

  // --- Multi-select de grupo muscular (toggle) ---
  const handleToggleGrupoMuscular = (grupo: GrupoMuscular) => {
    setFormValues((prev) => {
      const yaEsta = prev.grupoMuscular.includes(grupo)
      const siguiente = yaEsta
        ? prev.grupoMuscular.filter((g) => g !== grupo)
        : [...prev.grupoMuscular, grupo]
      return { ...prev, grupoMuscular: siguiente }
    })
    if (errorGrupoMuscular) setErrorGrupoMuscular('')
    if (regla) limpiar()
  }

  // --- Submit ---
  const handleSubmit = async () => {
    if (!formValues.nombre.trim()) {
      setErrorNombre('El nombre del ejercicio no puede estar vacío.')
      return
    }
    if (!formValues.tipoEjercicio) {
      setErrorTipoEjercicio('Tenés que seleccionar un tipo de ejercicio.')
      return
    }
    if (formValues.grupoMuscular.length === 0) {
      setErrorGrupoMuscular('Seleccioná al menos un grupo muscular.')
      return
    }

    try {
      await onUpdateExercise({ ...exercise, ...formValues })
    } catch (err) {
      // Si es una regla de negocio (ej: nombre duplicado) va al modal.
      if (manejar(err)) return
      setErrorNombre('No se pudo actualizar el ejercicio. Intentá de nuevo.')
    }
  }

  // --- Borrar ---
  const handleConfirmDelete = async () => {
    try {
      await onDelete(exercise.id)
      setIsDeleteModalOpen(false)
    } catch (err) {
      setIsDeleteModalOpen(false)
      manejar(err) // Si es una regla de negocio (ej: ejercicio en uso) va al modal.
    }
  }

  return (
    <div className="search-page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <Button
          variante="secundario"
          className="btn-danger-outline"
          onClick={onCancel}
          icono={<ArrowLeftIcon size={18} />}
          style={{ borderColor: 'var(--border-muted)', color: 'var(--text-muted)' }}
        >
          Volver a Consulta
        </Button>

        <span style={{
          background: 'rgba(0, 255, 0, 0.12)', color: 'var(--neon-green)',
          border: '1px solid var(--neon-green)', padding: '0.25rem 0.75rem',
          borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700,
          textTransform: 'uppercase',
        }}>
          Modo Edición
        </span>
      </div>

      {regla && (
        <BusinessRuleAlert
          modal
          titulo={
            regla.tipo === 'EjercicioYaExisteException'
              ? 'Nombre de ejercicio duplicado'
              : regla.tipo === 'EjercicioEnRutinaActivaException'
              ? 'No se puede eliminar el ejercicio'
              : 'No se pudo completar la acción'
          }
          mensaje={regla.message}
          onCerrar={limpiar}
        />
      )}

      <div className="main-layout" style={{ margin: 0, padding: 0 }}>
        <div className="form-column">
          <ExerciseForm
            currentValues={formValues}
            onFormChange={handleFormChange}
            onToggleGrupoMuscular={handleToggleGrupoMuscular} 
            onSubmit={handleSubmit}
            onCancel={onCancel}
            isEditing={true}
            errorNombre={errorNombre}
            errorTipoEjercicio={errorTipoEjercicio}
            errorGrupoMuscular={errorGrupoMuscular}
          />
        </div>

        <div className="preview-column">
          <ExerciseCardPreview
            nombre={formValues.nombre}
            observacion={formValues.observacion}
            imagenUrl={formValues.imagenUrl}
            grupoMuscular={formValues.grupoMuscular}
            tipoEjercicio={formValues.tipoEjercicio}
          />

          <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Acción Destructiva</div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>¿Deseas eliminar este ejercicio?</div>
            </div>
            <Button
              variante="eliminar"
              className="btn-danger-outline"
              onClick={() => setIsDeleteModalOpen(true)}
              icono={<TrashIcon size={16} />}
            >
              Eliminar
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        abierto={isDeleteModalOpen}
        titulo="¿Eliminar el ejercicio?"
        mensaje={`¿Estás seguro de eliminar "${exercise.nombre}"?`}
        textoConfirmar="Eliminar"
        variante="eliminar"
        onConfirmar={handleConfirmDelete}
        onCancelar={() => setIsDeleteModalOpen(false)}
      />
    </div>
  )
}