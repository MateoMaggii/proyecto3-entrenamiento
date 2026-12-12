import { AlumnoService } from '../../../../../services/alumnoService';
import type { Alumno, AlumnoFormValues } from '../../components-comunes/types';

export const alumnoApi = {
  crear: async (datos: AlumnoFormValues): Promise<Alumno> =>
    AlumnoService.crear(datos),
};
