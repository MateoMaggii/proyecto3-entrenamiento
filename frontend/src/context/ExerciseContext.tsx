import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Exercise } from '../types/exercise';
import { ExerciseService, type BusquedaEjerciciosResult, type FiltrosBusqueda } from '../services/exerciseService';

interface ExerciseContextType {
  exercises: Exercise[];
  cargando: boolean;
  error: string | null;
  filtros: FiltrosBusqueda;
  recargar: () => Promise<void>;
  crearEjercicio: (nuevo: Omit<Exercise, 'id' | 'createdAt'>) => Promise<Exercise>;
  actualizarEjercicio: (id: number, actualizado: Exercise) => Promise<Exercise>;
  eliminarEjercicio: (id: number) => Promise<void>;
  buscarEjercicios: (filtros: FiltrosBusqueda) => Promise<BusquedaEjerciciosResult>;
  limpiarFiltros: () => Promise<void>;
}

const ExerciseContext = createContext<ExerciseContextType | undefined>(undefined);

export const ExerciseProvider = ({ children }: { children: ReactNode }) => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filtros, setFiltros] = useState<FiltrosBusqueda>({});

  const cargarEjercicios = async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await ExerciseService.obtenerTodos(); 
      setExercises(data);
    } catch (err) {
      console.error(err);
      setError('No se pudieron cargar los ejercicios. Revisá tu conexión.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEjercicios();
  }, []);

  const crearEjercicio = async (nuevo: Omit<Exercise, 'id' | 'createdAt'>) : Promise<Exercise>=> {
    try {
      const creado = await ExerciseService.crear(nuevo);
      setExercises((prev) => [creado, ...prev]);
      return creado;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const actualizarEjercicio = async (id: number, actualizado: Exercise) : Promise<Exercise>=> {
    try {
      const guardado = await ExerciseService.actualizar(id, actualizado);
      setExercises((prev) => prev.map((ex) => (ex.id === id ? guardado : ex)));
      return guardado;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const eliminarEjercicio = async (id: number) => {
    try {
      await ExerciseService.eliminar(id);
      setExercises((prev) => prev.filter((ex) => Number(ex.id) !== id));
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const buscarEjercicios = async (nuevosFiltros: FiltrosBusqueda): Promise<BusquedaEjerciciosResult> => {
    try {
      // 👇 QUITAMOS EL setCargando(true) PARA QUE NO SE DESMONTE LA PANTALLA
      setFiltros(nuevosFiltros);
      const resultado = await ExerciseService.buscar(nuevosFiltros);
      setExercises(resultado.data); 
      return resultado;
    } catch (err) {
      console.error(err);
      throw new Error('Error al buscar ejercicios');
    }
  };

  const limpiarFiltros = async () => {
    setFiltros({});
    await cargarEjercicios();
  };

  return (
    <ExerciseContext.Provider
      value={{
        exercises,
        cargando,
        error,
        recargar: cargarEjercicios,
        crearEjercicio,
        actualizarEjercicio,
        eliminarEjercicio,
        buscarEjercicios,
        filtros,
        limpiarFiltros
      }}
    >
      {children}
    </ExerciseContext.Provider>
  );
};

export const useExercises = () => {
  const context = useContext(ExerciseContext);
  if (!context) {
    throw new Error('useExercises debe ser usado dentro de un ExerciseProvider');
  }
  return context;
};