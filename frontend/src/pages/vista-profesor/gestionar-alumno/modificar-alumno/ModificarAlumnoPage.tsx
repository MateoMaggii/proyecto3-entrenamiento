import React, { useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '../../../../components/ConfirmDialog/ConfirmDialog';
import { EmptyState } from '../../../../components/EmptyState/EmptyState';
import { ErrorMessage } from '../../../../components/ErrorMessage/ErrorMessage';
import { LoadingSpinner } from '../../../../components/LoadingSpinner/LoadingSpinner';
import { Select } from '../../../../components/Select/Select';
import { useAlumnos } from '../../../../context/useAlumnos';
import { useReglaDeNegocio } from '../../../../hooks/useReglaDeNegocio';
import { AlertaReglaAlumno } from '../components-comunes/AlertaReglaAlumno';
import { NotificacionToast } from '../components-comunes/NotificacionToast';
import type { Alumno, AlumnoFormValues } from '../components-comunes/types';
import { FormularioModificarAlumno } from './components/FormularioModificarAlumno';
import { PanelConfirmacionGuardado } from './components/PanelConfirmacionGuardado';
import '../components-comunes/gestionar-alumno.css';

export const ModificarAlumnoPage: React.FC<{ alumnoIdInicial?: string }> = ({ alumnoIdInicial = '' }) => {
  const { alumnos, cargando, error, recargar, actualizarAlumno } = useAlumnos();
  const { regla, manejar, limpiar } = useReglaDeNegocio();
  const [alumnoSeleccionadoId, setAlumnoSeleccionadoId] = useState<string>(alumnoIdInicial);
  const [resetKey, setResetKey] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [ultimoGuardado, setUltimoGuardado] = useState<Alumno | null>(null);
  const [mostrarDialogoDescartar, setMostrarDialogoDescartar] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timerToastRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerToastRef.current) {
        clearTimeout(timerToastRef.current);
      }
    };
  }, []);

  const mostrarToast = (mensaje: string) => {
    if (timerToastRef.current) {
      clearTimeout(timerToastRef.current);
    }
    setToast(mensaje);
    timerToastRef.current = setTimeout(() => setToast(null), 3500);
  };

  if (cargando) {
    return (
      <div className="gestionar-alumno-estado">
        <LoadingSpinner mensaje="Cargando alumnos..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="gestionar-alumno-estado">
        <ErrorMessage
          titulo="No se pudieron cargar los alumnos"
          mensaje={error}
          onReintentar={() => void recargar()}
        />
      </div>
    );
  }

  if (alumnos.length === 0) {
    return (
      <div className="gestionar-alumno-estado">
        <EmptyState
          titulo="Todavía no hay alumnos"
          descripcion="Registrá un alumno antes de modificar sus datos."
        />
      </div>
    );
  }

  const alumnoSeleccionado =
    alumnos.find((alumno) => alumno.id === alumnoSeleccionadoId) ?? alumnos[0];

  const handleGuardar = async (datos: AlumnoFormValues) => {
    try {
      setGuardando(true);
      setErrorEnvio(null);
      limpiar();
      const actualizado = await actualizarAlumno(alumnoSeleccionado.id, datos);
      setUltimoGuardado(actualizado);
      setResetKey((prev) => prev + 1);
      mostrarToast(
        `Datos de "${actualizado.nombre} ${actualizado.apellido}" actualizados correctamente.`,
      );
    } catch (err) {
      if (manejar(err)) {
        throw err;
      }
      const mensaje =
        err instanceof Error
          ? err.message
          : 'No se pudo actualizar el alumno. Intentá nuevamente.';
      setErrorEnvio(mensaje);
      throw err;
    } finally {
      setGuardando(false);
    }
  };

  const handleCancelar = (hayCambios: boolean) => {
    setErrorEnvio(null);
    limpiar();
    if (hayCambios) {
      setMostrarDialogoDescartar(true);
      return;
    }
    setUltimoGuardado(null);
  };

  const handleConfirmarDescartar = () => {
    setResetKey((prev) => prev + 1);
    setUltimoGuardado(null);
    setErrorEnvio(null);
    limpiar();
    setMostrarDialogoDescartar(false);
  };

  const handleCambioCampo = () => {
    if (regla) limpiar();
    if (errorEnvio) setErrorEnvio(null);
  };

  return (
    <main className="gestionar-alumno-pagina">
      <AlertaReglaAlumno
        regla={regla}
        operacion="modificar"
        onCerrar={limpiar}
      />

      {alumnos.length > 1 && (
        <section className="gestionar-alumno-selector-card">
          <Select
            label="Seleccionar alumno a modificar"
            value={alumnoSeleccionado.id}
            opciones={alumnos.map((alumno) => ({
              valor: alumno.id,
              etiqueta: `${alumno.apellido}, ${alumno.nombre} (DNI: ${alumno.dni})`,
            }))}
            onChange={(e) => {
              if (!e.target.value) return;
              setAlumnoSeleccionadoId(e.target.value);
              setUltimoGuardado(null);
              setErrorEnvio(null);
              limpiar();
              setResetKey((prev) => prev + 1);
            }}
          />
        </section>
      )}

      <FormularioModificarAlumno
        key={`${alumnoSeleccionado.id}-${resetKey}`}
        alumno={alumnoSeleccionado}
        onGuardar={handleGuardar}
        onCancelar={handleCancelar}
        onCambioCampo={handleCambioCampo}
        guardando={guardando}
        errorEnvio={errorEnvio}
      />

      {ultimoGuardado && <PanelConfirmacionGuardado alumno={ultimoGuardado} />}

      <ConfirmDialog
        abierto={mostrarDialogoDescartar}
        titulo="¿Descartar los cambios?"
        mensaje="Perderás las modificaciones que todavía no guardaste."
        textoConfirmar="Descartar"
        variante="eliminar"
        onConfirmar={handleConfirmarDescartar}
        onCancelar={() => setMostrarDialogoDescartar(false)}
      />

      <NotificacionToast mensaje={toast} />
    </main>
  );
};

export default ModificarAlumnoPage;
