import { useCallback, useEffect, useState } from 'react';
import { alumnoApi } from '../services/alumnoApi';
import type { Alumno } from '../../components-comunes/types';

export function useConsultarAlumnos() {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [termino, setTermino] = useState('');
  const [estado, setEstado] = useState('');
  const [detalle, setDetalle] = useState<Alumno | null>(null);

  // El filtrado lo hace el backend
  const buscar = async () => {
    try {
      setCargando(true);
      setError(null);
      setAlumnos(
        await alumnoApi.obtenerTodos({
          termino: termino || undefined,
          estado: estado || undefined,
        }),
      );
    } catch {
      setError('No se pudieron cargar los alumnos. Intentá nuevamente.');
    } finally {
      setCargando(false);
    }
  };

  // Carga inicial
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { buscar(); }, []);

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      setAlumnos(
        await alumnoApi.obtenerTodos({
          termino: termino || undefined,
          estado: estado || undefined,
        })
      );
    } catch {
      setError('No se pudieron cargar los alumnos. Intentá nuevamente.');
    } finally {
      setCargando(false);
    }
  }, [termino, estado]);

  // Carga inicial
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { cargar(); }, [cargar]);

  const verDetalle = async (id: string) => {
    try {
      setDetalle(await alumnoApi.obtenerPorId(id));
    } catch (err) {
      console.error(err);
    }
  }

  const cerrarDetalle = () => setDetalle(null);

  return { alumnos, cargando, error, termino, setTermino, estado, setEstado, buscar, detalle, verDetalle, cerrarDetalle, cargar };
}