import { useCallback, useEffect, useRef, useState } from 'react';
import { planEntrenamientoApi } from '../services/planEntrenamientoApi';
import type { Plan } from '../../../../../types/plan';

export function useConsultarPlanes() {
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [estado, setEstado] = useState('');
  const [detalle, setDetalle] = useState<Plan | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [errorDetalle, setErrorDetalle] = useState<string | null>(null);
  const ultimoPedido = useRef(0);

  const cargar = useCallback(async () => {
    const pedido = ++ultimoPedido.current;
    try {
      setCargando(true);
      setError(null);
      const datos = await planEntrenamientoApi.obtenerPorEstado(estado);
      if (pedido === ultimoPedido.current) setPlanes(datos);
    } catch {
      if (pedido === ultimoPedido.current) setError('No se pudieron cargar los planes de entrenamiento.');
    } finally {
      if (pedido === ultimoPedido.current) setCargando(false);
    }
  }, [estado]);

  // Recarga cada vez que cambia el filtro
  useEffect(() => { cargar(); }, [cargar]);

  const verDetalle = async (id: string) => {
    setDetalle(planes.find((p) => String(p.id) === String(id)) ?? null);
    setCargandoDetalle(true);
    setErrorDetalle(null);
    try {
      const completo = await planEntrenamientoApi.obtenerPorId(Number(id));
      setDetalle((actual) => (actual && String(actual.id) === String(completo.id) ? completo : actual));
    } catch {
      setErrorDetalle('No se pudo cargar el detalle del plan.');
    } finally {
      setCargandoDetalle(false);
    }
  };

  const cerrarDetalle = () => setDetalle(null);

  return { planes, cargando, error, estado, setEstado, detalle, cargandoDetalle, errorDetalle, recargar: cargar, verDetalle, cerrarDetalle };
}