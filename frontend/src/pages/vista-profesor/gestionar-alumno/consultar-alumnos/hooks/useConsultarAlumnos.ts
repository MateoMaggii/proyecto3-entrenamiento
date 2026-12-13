import { useCallback, useEffect, useState } from 'react';
import { alumnoApi } from '../services/alumnoApi';
import type { Alumno } from '../../components-comunes/types';

export function useConsultarAlumnos() {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [termino, setTermino] = useState('');
  const [estado, setEstado] = useState('');
  const [filtros, setFiltros] = useState({ termino: '', estado: '', pagina: 1 });
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [detalle, setDetalle] = useState<Alumno | null>(null);

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
            const r = await alumnoApi.consultar({ ...filtros, limite: POR_PAGINA });
      setAlumnos(r.alumnos);
      setTotalPaginas(r.totalPaginas);
    } catch {
      setError('No se pudieron cargar los alumnos. Intentá nuevamente.');
    } finally {
      setCargando(false);
    }
  }, [filtros]);

  useEffect(() => { cargar(); }, [cargar]);

  const buscar = () => setFiltros({ termino: termino.trim(), estado, pagina: 1 });
  const cambiarPagina = (pagina: number) => setFiltros((f) => ({ ...f, pagina }));

  const verDetalle = (id: string) =>
    setDetalle(alumnos.find((a) => String(a.id) === id) ?? null);
  const cerrarDetalle = () => setDetalle(null);

  return {
    alumnos, cargando, error, termino, setTermino, estado, setEstado, buscar, cargar,
    pagina: filtros.pagina, totalPaginas, cambiarPagina, detalle, verDetalle, cerrarDetalle,
  };
}

const POR_PAGINA = 10; // cambiá este número (máximo 50)