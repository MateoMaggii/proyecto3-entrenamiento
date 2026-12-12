import { AlumnoService } from '../../../../../services/alumnoService';
import type { Alumno, AlumnoFormValues } from '../../components-comunes/types';

export const alumnoApi = {
  obtener: async (id: string): Promise<Alumno | null> =>
    AlumnoService.obtenerPorId(id),

  actualizar: async (
    id: string,
    datos: Partial<AlumnoFormValues>,
  ): Promise<Alumno> => AlumnoService.actualizar(id, datos),
};
