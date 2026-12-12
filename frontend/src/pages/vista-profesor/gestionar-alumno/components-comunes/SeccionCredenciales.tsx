import React from 'react';
import { Input } from '../../../../components/Input/Input';
import { CampoContrasenia } from './CampoContrasenia';
import type { AlumnoFormValues, ErroresFormularioAlumno } from './types';

interface SeccionCredencialesProps {
  correo: string;
  contrasenia: string;
  errores: ErroresFormularioAlumno;
  onCampoChange: (
    campo: keyof Pick<AlumnoFormValues, 'correo' | 'contrasenia'>,
    valor: string,
  ) => void;
  disabled?: boolean;
  contraseniaOpcional?: boolean;
}

export const SeccionCredenciales: React.FC<SeccionCredencialesProps> = ({
  correo,
  contrasenia,
  errores,
  onCampoChange,
  disabled = false,
  contraseniaOpcional = false,
}) => (
  <section className="gestionar-alumno-seccion">
    <h3 className="gestionar-alumno-seccion-titulo">Credenciales de acceso</h3>

    <Input
      label="Correo electrónico *"
      type="email"
      autoComplete="email"
      placeholder="Ej: juan.perez@email.com"
      value={correo}
      maxLength={100}
      disabled={disabled}
      error={errores.correo}
      onChange={(e) => onCampoChange('correo', e.target.value)}
    />

    <CampoContrasenia
      value={contrasenia}
      error={errores.contrasenia}
      disabled={disabled}
      opcional={contraseniaOpcional}
      onChange={(valor) => onCampoChange('contrasenia', valor)}
    />
  </section>
);
