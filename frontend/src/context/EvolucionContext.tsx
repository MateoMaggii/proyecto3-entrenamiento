import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { EvolucionEjercicio, GruposTrabajados, ResumenPlan } from '../types/evolucion';
import { EvolucionService } from '../services/evolucionService';

interface EvolucionContextType {
  pesos: EvolucionEjercicio[];
  resumen: ResumenPlan | null;
  grupos: GruposTrabajados | null;
  cargando: boolean;
  error: string | null;
  cargarEvolucion: (alumnoId: number) => Promise<void>;
}

const EvolucionContext = createContext<EvolucionContextType | undefined>(undefined);

export const EvolucionProvider = ({ children }: { children: ReactNode }) => {
  const [pesos, setPesos] = useState<EvolucionEjercicio[]>([]);
  const [resumen, setResumen] = useState<ResumenPlan | null>(null);
  const [grupos, setGrupos] = useState<GruposTrabajados | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarEvolucion = async (alumnoId: number) => {
    try {
      setCargando(true);
      setError(null);
      const [p, r, g] = await Promise.all([
        EvolucionService.obtenerPesos(alumnoId),
        EvolucionService.obtenerResumenPlan(alumnoId),
        EvolucionService.obtenerGruposTrabajados(alumnoId),
      ]);
      setPesos(p);
      setResumen(r);
      setGrupos(g);
    } catch {
      setError('No se pudieron cargar las estadísticas. Intentá nuevamente.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <EvolucionContext.Provider value={{ pesos, resumen, grupos, cargando, error, cargarEvolucion }}>
      {children}
    </EvolucionContext.Provider>
  );
};

export const useEvolucion = () => {
  const context = useContext(EvolucionContext);
  if (!context) throw new Error('useEvolucion debe usarse dentro de un EvolucionProvider');
  return context;
};