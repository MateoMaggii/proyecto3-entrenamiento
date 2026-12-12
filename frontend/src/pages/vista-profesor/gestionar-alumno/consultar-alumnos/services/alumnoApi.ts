import type { Alumno } from '../../components-comunes/types';
import {AlumnoService} from '../../../../../services/alumnoService';


export const alumnoApi = {
  obtenerTodos: async (filtros?: { termino?: string, estado?: string }): Promise<Alumno[]> => {
    return AlumnoService.obtenerTodos(filtros);
  },

  obtenerPorId: async (id: string): Promise<Alumno | null> => {
    return AlumnoService.obtenerPorId(id);
  }
};