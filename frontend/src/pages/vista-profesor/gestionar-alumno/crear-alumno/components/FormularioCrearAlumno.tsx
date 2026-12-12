import React, { useState } from 'react';
import { FormularioAlumno } from '../../components-comunes/FormularioAlumno';
import { UserPlusIcon } from '../../components-comunes/Icons';
import { validarFormularioAlumno } from '../../components-comunes/validarAlumno';
import type {
  AlumnoFormValues,
  ErroresFormularioAlumno,
  ObjetivoAlumno,
} from '../../components-comunes/types';

interface FormularioCrearAlumnoProps {
  onRegistrar: (datos: AlumnoFormValues) => Promise<void> | void;
  onCancelar: () => void;
  onCambioCampo?: () => void;
  guardando?: boolean;
  errorEnvio?: string | null;
}

const VALORES_INICIALES: AlumnoFormValues = {
  nombre: '',
  apellido: '',
  dni: '',
  telefono: '',
  correo: '',
  contrasenia: '',
  objetivos: [],
};

export const FormularioCrearAlumno: React.FC<FormularioCrearAlumnoProps> = ({
  onRegistrar,
  onCancelar,
  onCambioCampo,
  guardando = false,
  errorEnvio = null,
}) => {
  const [valores, setValores] = useState<AlumnoFormValues>(VALORES_INICIALES);
  const [errores, setErrores] = useState<ErroresFormularioAlumno>({});

  const handleCampoChange = (
    campo: keyof Omit<AlumnoFormValues, 'objetivos'>,
    valor: string,
  ) => {
    setValores((prev) => ({ ...prev, [campo]: valor }));
    if (errores[campo]) {
      setErrores((prev) => ({ ...prev, [campo]: undefined }));
    }
    onCambioCampo?.();
  };

  const handleToggleObjetivo = (objetivo: ObjetivoAlumno) => {
    setValores((prev) => ({
      ...prev,
      objetivos: prev.objetivos.includes(objetivo)
        ? prev.objetivos.filter((item) => item !== objetivo)
        : [...prev.objetivos, objetivo],
    }));
    if (errores.objetivos) {
      setErrores((prev) => ({ ...prev, objetivos: undefined }));
    }
    onCambioCampo?.();
  };

  const limpiarFormulario = () => {
    setValores(VALORES_INICIALES);
    setErrores({});
  };

  const handleSubmit = async () => {
    const valoresNormalizados: AlumnoFormValues = {
      nombre: valores.nombre.trim(),
      apellido: valores.apellido.trim(),
      dni: valores.dni.trim(),
      telefono: valores.telefono.trim(),
      correo: valores.correo.trim(),
      contrasenia: valores.contrasenia,
      objetivos: [...valores.objetivos],
    };

    const nuevosErrores = await validarFormularioAlumno(
      valoresNormalizados,
      'crear',
    );
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    try {
      await onRegistrar(valoresNormalizados);
      limpiarFormulario();
    } catch {
      // El componente padre muestra el errorEnvio o AlertaReglaAlumno
    }
  };

  const handleCancelar = () => {
    limpiarFormulario();
    onCancelar();
  };

  return (
    <FormularioAlumno
      titulo="Registrar alumno"
      subtitulo="Completá los datos personales, las credenciales de acceso y los objetivos del alumno."
      iconoEncabezado={<UserPlusIcon size={24} />}
      valores={valores}
      errores={errores}
      errorEnvio={errorEnvio}
      guardando={guardando}
      textoGuardar="Guardar"
      iconoGuardar={<UserPlusIcon size={18} />}
      onCampoChange={handleCampoChange}
      onToggleObjetivo={handleToggleObjetivo}
      onSubmit={() => void handleSubmit()}
      onCancelar={handleCancelar}
    />
  );
};
