import React from 'react';
import { Input } from '../../../../components/Input/Input';
import type { AlumnoFormValues, ErroresFormularioAlumno } from './types';

interface SeccionDatosPersonalesProps {
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  errores: ErroresFormularioAlumno;
  onCampoChange: (
    campo: keyof Pick<
      AlumnoFormValues,
      'nombre' | 'apellido' | 'dni' | 'telefono'
    >,
    valor: string,
  ) => void;
  disabled?: boolean;
}

export const SeccionDatosPersonales: React.FC<SeccionDatosPersonalesProps> = ({
  nombre,
  apellido,
  dni,
  telefono,
  errores,
  onCampoChange,
  disabled = false,
}) => (
  <section className="gestionar-alumno-seccion">
    <h3 className="gestionar-alumno-seccion-titulo">Datos personales</h3>

    <div className="gestionar-alumno-fila">
      <Input
        label="Nombre *"
        type="text"
        autoComplete="given-name"
        placeholder="Ej: Juan"
        value={nombre}
        maxLength={50}
        disabled={disabled}
        error={errores.nombre}
        onChange={(e) => onCampoChange('nombre', e.target.value)}
      />

      <Input
        label="Apellido *"
        type="text"
        autoComplete="family-name"
        placeholder="Ej: Pérez"
        value={apellido}
        maxLength={50}
        disabled={disabled}
        error={errores.apellido}
        onChange={(e) => onCampoChange('apellido', e.target.value)}
      />
    </div>

    <div className="gestionar-alumno-fila">
      <Input
        label="DNI *"
        type="text"
        inputMode="numeric"
        placeholder="Ej: 40123456"
        value={dni}
        maxLength={8}
        disabled={disabled}
        error={errores.dni}
        onChange={(e) => onCampoChange('dni', e.target.value.replace(/\D/g, ''))}
      />

      <Input
        label="Teléfono *"
        type="tel"
        autoComplete="tel"
        placeholder="Ej: +54 9 11 1234-5678"
        value={telefono}
        maxLength={20}
        disabled={disabled}
        error={errores.telefono}
        onChange={(e) => onCampoChange('telefono', e.target.value)}
      />
    </div>
  </section>
);
