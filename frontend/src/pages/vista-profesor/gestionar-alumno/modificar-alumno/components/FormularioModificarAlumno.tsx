import React, { useState } from 'react';
import { Badge } from '../../../../../components/Badge/Badge';
import { FormularioAlumno } from '../../components-comunes/FormularioAlumno';
import { SaveIcon, UserEditIcon } from '../../components-comunes/Icons';
import {
  hayCambiosEnAlumno,
  validarFormularioAlumno,
} from '../../components-comunes/validarAlumno';
import type {
  Alumno,
  AlumnoFormValues,
  ErroresFormularioAlumno,
  ObjetivoAlumno,
} from '../../components-comunes/types';
import { BadgeIdentificadorAlumno } from './BadgeIdentificadorAlumno';

interface FormularioModificarAlumnoProps {
  alumno: Alumno;
  onGuardar: (datos: AlumnoFormValues) => Promise<void> | void;
  onCancelar: (hayCambios: boolean) => void;
  onCambioCampo?: () => void;
  guardando?: boolean;
  errorEnvio?: string | null;
}

const extraerValoresIniciales = (alumno: Alumno): AlumnoFormValues => ({
  nombre: alumno.nombre,
  apellido: alumno.apellido,
  dni: alumno.dni,
  telefono: alumno.telefono,
  correo: alumno.correo,
  contrasenia: alumno.contrasenia,
  objetivos: [...alumno.objetivos],
});

export const FormularioModificarAlumno: React.FC<
  FormularioModificarAlumnoProps
> = ({
  alumno,
  onGuardar,
  onCancelar,
  onCambioCampo,
  guardando = false,
  errorEnvio = null,
}) => {
  const [valores, setValores] = useState<AlumnoFormValues>(() =>
    extraerValoresIniciales(alumno),
  );
  const [errores, setErrores] = useState<ErroresFormularioAlumno>({});

  const hayCambios = hayCambiosEnAlumno(valores, alumno);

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

  const handleRestaurar = () => {
    setValores(extraerValoresIniciales(alumno));
    setErrores({});
    onCambioCampo?.();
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
      'modificar',
    );
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    try {
      await onGuardar(valoresNormalizados);
    } catch {
      // El componente padre muestra el errorEnvio o AlertaReglaAlumno
    }
  };

  return (
    <FormularioAlumno
      titulo="Modificar alumno"
      subtitulo="Editá los datos del alumno y guardá los cambios."
      iconoEncabezado={<UserEditIcon size={24} />}
      badgeEncabezado={
        hayCambios ? (
          <Badge variante="exito" tamano="chico">
            Cambios sin guardar
          </Badge>
        ) : undefined
      }
      encabezadoExtra={
        <BadgeIdentificadorAlumno id={alumno.id} creadoEn={alumno.creadoEn} />
      }
      ayudaObjetivos="Modificá los objetivos según la evolución del alumno."
      valores={valores}
      errores={errores}
      errorEnvio={errorEnvio}
      guardando={guardando}
      deshabilitarGuardar={!hayCambios}
      deshabilitarRestaurar={!hayCambios}
      contraseniaOpcional={true}
      textoGuardar="Guardar"
      iconoGuardar={<SaveIcon size={18} />}
      onCampoChange={handleCampoChange}
      onToggleObjetivo={handleToggleObjetivo}
      onSubmit={() => void handleSubmit()}
      onCancelar={() => onCancelar(hayCambios)}
      onRestaurar={handleRestaurar}
    />
  );
};
