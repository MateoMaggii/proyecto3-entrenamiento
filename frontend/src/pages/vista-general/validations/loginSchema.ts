import * as yup from 'yup';

export interface LoginFormValues {
  correo: string;
  contrasenia: string;
}

export const loginSchema = yup.object<LoginFormValues>().shape({
  correo: yup
    .string()
    .trim()
    .required('El correo es obligatorio.')
    .email('El correo no tiene un formato válido.'),
  contrasenia: yup
    .string()
    .required('La contraseña es obligatoria.')
    .min(6, 'La contraseña debe tener al menos 6 caracteres.'), 
});