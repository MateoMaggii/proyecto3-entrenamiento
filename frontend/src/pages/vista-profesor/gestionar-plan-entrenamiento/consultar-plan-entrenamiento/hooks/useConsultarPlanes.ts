import { useCallback, useEffect, useState } from 'react';
import { planEntrenamientoApi } from '../services/planEntrenamientoApi';
import type { Plan } from '../../../../../types/plan';


export function useConsultarPlanes() {
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [estado, setEstado] = useState('');
  const [detalle, setDetalle] = useState<Plan | null>(null);

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      setPlanes(await planEntrenamientoApi.obtenerTodos({ estado: estado || undefined }));
    } catch {
      setError('No se pudieron cargar los planes de entrenamiento.');
    } finally {
      setCargando(false);
    }
  }, [estado]);

  // Recarga cada vez que cambia el filtro
  useEffect(() => { cargar(); }, [cargar]);

  const verDetalle = async (id: string) => {
    try {
      setDetalle(await planEntrenamientoApi.obtenerPorId(Number(id)));
    } catch (err) {
      console.error(err);
    }
  };

  const cerrarDetalle = () => setDetalle(null);

  return { planes, cargando, error, estado, setEstado, detalle, recargar: cargar, verDetalle, cerrarDetalle };
}