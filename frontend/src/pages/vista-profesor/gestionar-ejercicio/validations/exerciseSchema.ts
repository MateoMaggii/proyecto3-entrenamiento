import * as yup from 'yup';
import type { ExerciseFormValues } from '../components/ExerciseForm';

export const exerciseSchema = yup.object<ExerciseFormValues>().shape({
  nombre: yup
    .string()
    .trim()
    .required('El nombre del ejercicio es obligatorio.')
    .max(60, 'El nombre no puede superar los 60 caracteres.'),

  observacion: yup
    .string()
    .trim()
    .max(300, 'La observación no puede superar los 300 caracteres.')
    .optional(),

    grupoMuscular: yup
    .array()
    .of(yup.string().required())
    .min(1, 'Seleccioná al menos un grupo muscular.')
    .required('Seleccioná al menos un grupo muscular.'),

  tipoEjercicio: yup
  .string()
  .required('Debe seleccionar un tipo de ejercicio.'),
  
  imagenUrl: yup
  .string()
  .max(1000000, 'La imagen es demasiado grande para ser procesada.') // Límite de respaldo
  .optional(),
});