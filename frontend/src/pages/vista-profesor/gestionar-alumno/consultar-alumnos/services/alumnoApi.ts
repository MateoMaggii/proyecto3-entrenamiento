import type { Alumno } from '../../components-comunes/types';
import {AlumnoService} from '../../../../../services/alumnoService';


export const alumnoApi = {
  obtenerTodos: async (): Promise<Alumno[]> => {
    return AlumnoService.obtenerTodos();
  },

  obtenerPorId: async (id: string): Promise<Alumno | null> => {
    return AlumnoService.obtenerPorId(id);
  },

  consultar: AlumnoService.consultar,
};