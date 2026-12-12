import React from 'react';
import type { ReactNode } from 'react';
import { Button } from '../../../../components/Button/Button';
import { ErrorMessage } from '../../../../components/ErrorMessage/ErrorMessage';
import { EncabezadoGestionAlumno } from './EncabezadoGestionAlumno';
import { SeccionCredenciales } from './SeccionCredenciales';
import { SeccionDatosPersonales } from './SeccionDatosPersonales';
import { SelectorObjetivos } from './SelectorObjetivos';
import { RefreshIcon } from './Icons';
import type {
  AlumnoFormValues,
  ErroresFormularioAlumno,
  ObjetivoAlumno,
} from './types';

interface FormularioAlumnoProps {
  titulo: string;
  subtitulo: string;
  iconoEncabezado: ReactNode;
  badgeEncabezado?: ReactNode;
  encabezadoExtra?: ReactNode;
  ayudaObjetivos?: string;
  valores: AlumnoFormValues;
  errores: ErroresFormularioAlumno;
  errorEnvio?: string | null;
  guardando?: boolean;
  deshabilitarGuardar?: boolean;
  contraseniaOpcional?: boolean;
  textoGuardar?: string;
  iconoGuardar?: ReactNode;
  textoCancelar?: string;
  onCampoChange: (
    campo: keyof Omit<AlumnoFormValues, 'objetivos'>,
    valor: string,
  ) => void;
  onToggleObjetivo: (objetivo: ObjetivoAlumno) => void;
  onSubmit: () => void;
  onCancelar: () => void;
  onRestaurar?: () => void;
  deshabilitarRestaurar?: boolean;
}

export const FormularioAlumno: React.FC<FormularioAlumnoProps> = ({
  titulo,
  subtitulo,
  iconoEncabezado,
  badgeEncabezado,
  encabezadoExtra,
  ayudaObjetivos,
  valores,
  errores,
  errorEnvio,
  guardando = false,
  deshabilitarGuardar = false,
  contraseniaOpcional = false,
  textoGuardar = 'Guardar',
  iconoGuardar,
  textoCancelar = 'Cancelar',
  onCampoChange,
  onToggleObjetivo,
  onSubmit,
  onCancelar,
  onRestaurar,
  deshabilitarRestaurar = false,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <EncabezadoGestionAlumno
        titulo={titulo}
        subtitulo={subtitulo}
        icono={iconoEncabezado}
        badge={badgeEncabezado}
      />

      {encabezadoExtra}

      {errorEnvio && (
        <div className="formulario-alumno__error-envio">
          <ErrorMessage titulo="No se pudo guardar" mensaje={errorEnvio} />
        </div>
      )}

      <SeccionDatosPersonales
        nombre={valores.nombre}
        apellido={valores.apellido}
        dni={valores.dni}
        telefono={valores.telefono}
        errores={errores}
        disabled={guardando}
        onCampoChange={onCampoChange}
      />

      <SeccionCredenciales
        correo={valores.correo}
        contrasenia={valores.contrasenia}
        errores={errores}
        disabled={guardando}
        contraseniaOpcional={contraseniaOpcional}
        onCampoChange={onCampoChange}
      />

      <SelectorObjetivos
        seleccionados={valores.objetivos}
        onToggle={onToggleObjetivo}
        error={errores.objetivos}
        ayuda={ayudaObjetivos}
        disabled={guardando}
      />

      <div className="formulario-alumno__acciones">
        <Button
          variante="cancelar"
          onClick={onCancelar}
          disabled={guardando}
        >
          {textoCancelar}
        </Button>

        {onRestaurar && (
          <Button
            variante="secundario"
            onClick={onRestaurar}
            disabled={guardando || deshabilitarRestaurar}
            icono={<RefreshIcon size={16} />}
          >
            Restaurar
          </Button>
        )}

        <Button
          variante="primario"
          type="submit"
          cargando={guardando}
          disabled={deshabilitarGuardar}
          icono={iconoGuardar}
        >
          {textoGuardar}
        </Button>
      </div>
    </form>
  );
};
