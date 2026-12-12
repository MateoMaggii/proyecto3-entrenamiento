import React, { useState } from 'react';
import { Input } from '../../../../components/Input/Input';
import { EyeIcon, EyeOffIcon } from './Icons';

interface CampoContraseniaProps {
  label?: string;
  value: string;
  onChange: (valor: string) => void;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  opcional?: boolean;
}

export const CampoContrasenia: React.FC<CampoContraseniaProps> = ({
  label,
  value,
  onChange,
  error,
  placeholder,
  disabled = false,
  opcional = false,
}) => {
  const [mostrar, setMostrar] = useState(false);

  const labelFinal =
    label ??
    (opcional
      ? 'Nueva contraseña (opcional, mínimo 6 caracteres)'
      : 'Contraseña de acceso * (mínimo 6 caracteres)');

  const placeholderFinal =
    placeholder ??
    (opcional
      ? 'Dejá vacío para mantener la contraseña actual'
      : 'Contraseña para el alumno');

  return (
    <div className="campo-contrasenia">
      <Input
        label={labelFinal}
        type={mostrar ? 'text' : 'password'}
        autoComplete="new-password"
        placeholder={placeholderFinal}
        value={value}
        maxLength={64}
        disabled={disabled}
        error={error}
        className="campo-contrasenia__input"
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="campo-contrasenia__toggle"
        onClick={() => setMostrar((prev) => !prev)}
        disabled={disabled}
        aria-label={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        title={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {mostrar ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
      </button>
    </div>
  );
};
