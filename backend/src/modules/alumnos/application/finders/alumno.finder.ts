import { ListarAlumnosQueryDto } from '../../infrastructure/adapters/in/http/dtos/listar-alumnos-query.dto';
import { AlumnoParaAuthResponse, AlumnoResponse } from '../responses/alumno.response';

export interface AlumnoFinder {
  buscarPorId(id: number): Promise<AlumnoResponse | null>;
  buscarPorCorreo(correo: string): Promise<AlumnoParaAuthResponse | null>;
  buscarPorDni(dni: string): Promise<AlumnoResponse | null>;
  listarTodos(): Promise<AlumnoResponse[]>;
  buscarPorNombre(termino: string): Promise<AlumnoResponse[]>;
    consultar(filtros: ListarAlumnosQueryDto): Promise<{ datos: AlumnoResponse[]; totalPaginas: number }>;
}

export const ALUMNO_FINDER = Symbol('ALUMNO_FINDER');