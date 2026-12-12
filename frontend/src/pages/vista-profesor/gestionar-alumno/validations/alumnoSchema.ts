import * as yup from 'yup';
import { OBJETIVOS_ALUMNO } from '../components-comunes/types';

const REGEX_DNI = /^\d{7,8}$/;
const REGEX_TELEFONO = /^[\d\s+\-()]{7,20}$/;

const camposBaseAlumno = {
  nombre: yup
    .string()
    .trim()
    .required('El nombre es obligatorio.')
    .max(50, 'El nombre no puede superar los 50 caracteres.'),

  apellido: yup
    .string()
    .trim()
    .required('El apellido es obligatorio.')
    .max(50, 'El apellido no puede superar los 50 caracteres.'),

  dni: yup
    .string()
    .trim()
    .required('El DNI es obligatorio.')
    .matches(REGEX_DNI, 'El DNI debe tener 7 u 8 dígitos numéricos.'),

  telefono: yup
    .string()
    .trim()
    .required('El teléfono es obligatorio.')
    .matches(REGEX_TELEFONO, 'Ingresá un número de teléfono válido.'),

  correo: yup
    .string()
    .trim()
    .required('El correo electrónico es obligatorio.')
    .email('Ingresá un correo electrónico válido.')
    .max(100, 'El correo electrónico no puede superar los 100 caracteres.'),

  objetivos: yup
    .array()
    .of(
      yup
        .string()
        .oneOf(OBJETIVOS_ALUMNO, 'Objetivo inválido.')
        .required('Objetivo inválido.'),
    )
    .min(1, 'Seleccioná al menos un objetivo.')
    .required('Seleccioná al menos un objetivo.'),
};

export const alumnoCrearSchema = yup.object({
  ...camposBaseAlumno,
  contrasenia: yup
    .string()
    .required('La contraseña es obligatoria.')
    .min(6, 'La contraseña debe tener al menos 6 caracteres.')
    .max(64, 'La contraseña no puede superar los 64 caracteres.'),
});

export const alumnoModificarSchema = yup.object({
  ...camposBaseAlumno,
  contrasenia: yup
    .string()
    .optional()
    .test(
      'min-contrasenia-si-completa',
      'La contraseña debe tener al menos 6 caracteres.',
      (valor) => !valor || valor.length >= 6,
    )
    .max(64, 'La contraseña no puede superar los 64 caracteres.'),
});
