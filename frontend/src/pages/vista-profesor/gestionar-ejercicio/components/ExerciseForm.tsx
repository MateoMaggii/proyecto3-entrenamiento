import React from 'react'
import type { Exercise, GrupoMuscular} from '../../../../types/exercise'
import { Input } from '../../../../components/Input/Input'
import { Textarea } from '../../../../components/TextArea/TextArea'
import { Button } from '../../../../components/Button/Button'
import { CheckIcon, PlusIcon } from '../../../../components/Icons'
import { ExerciseSelectors } from './ExerciseSelectors'
import { ExerciseImageUploader } from './ExerciseImageUploader'

export type ExerciseFormValues = Omit<Exercise, 'id' | 'createdAt'>

interface ExerciseFormProps {
  currentValues: ExerciseFormValues
  onFormChange: (field: keyof ExerciseFormValues, value: string) => void
  onToggleGrupoMuscular?: (grupo: GrupoMuscular) => void
  onSubmit: () => void
  onCancel: () => void
  isEditing?: boolean
  errorNombre?: string 
  errorTipoEjercicio?: string
  errorGrupoMuscular?: string
}

export const ExerciseForm: React.FC<ExerciseFormProps> = ({
  currentValues,
  onFormChange,
  onToggleGrupoMuscular,
  onSubmit,
  onCancel,
  isEditing = false,
  errorNombre,
  errorTipoEjercicio,
  errorGrupoMuscular,
}) => {

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit() // El padre se encarga de validar y guardar
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2 className="font-colvetica">
          {isEditing ? 'Editar Ejercicio' : 'Registrar Ejercicio'}
        </h2>
        <p>
          {isEditing 
            ? 'Modifica los campos del ejercicio seleccionado y guarda los cambios.' 
            : 'Completa la información técnica, categoriza y carga una imagen.'}
        </p>
      </div>

      {/* Nombre */}
      <div className="form-group">
        <Input
          label={`Nombre del ejercicio *`}
          placeholder="Ej: Sentadilla con barra..."
          value={currentValues.nombre}
          maxLength={60}
          onChange={(e) => onFormChange('nombre', e.target.value)}
          error={errorNombre}
          className="field-input"
        />
      </div>

      {/* Selectores (Tipo y Grupo Muscular) */}
      <ExerciseSelectors
        tipoEjercicio={currentValues.tipoEjercicio}
        onChangeTipo={(tipo) => onFormChange('tipoEjercicio', tipo)}
        grupoMuscular={currentValues.grupoMuscular}
        onToggleGrupo={(grupo) => onToggleGrupoMuscular?.(grupo)}  
        errorTipoEjercicio={errorTipoEjercicio}
        errorGrupoMuscular={errorGrupoMuscular}
      />

      {/* Imagen */}
      <ExerciseImageUploader 
        imagenUrl={currentValues.imagenUrl} 
        onChangeImagen={(url) => onFormChange('imagenUrl', url)} 
      />

      {/* Observación */}
      <div className="form-group">
        <Textarea
          label={`Observación`}
          placeholder="Notas de técnica, respiración o postura..."
          value={currentValues.observacion}
          onChange={(e) => onFormChange('observacion', e.target.value)}
          maxLength={300}
          className="field-textarea"
        />
      </div>

      {/* Botones */}
      <div className="form-actions">
        <Button
          type="button"
          variante="eliminar"
          className="btn-danger"
          onClick={onCancel}
        >
          {isEditing ? 'Cancelar Edición' : 'Cancelar / Limpiar'}
        </Button>

        <Button 
          type="submit" 
          variante="primario" 
          className="btn-primary" 
          icono={isEditing ? <CheckIcon size={20} color="#000000" /> : <PlusIcon size={20} color="#000000" />}
        >
          {isEditing ? 'Guardar Cambios' : 'Registrar Ejercicio'}
        </Button>
      </div>
    </form>
  )
}