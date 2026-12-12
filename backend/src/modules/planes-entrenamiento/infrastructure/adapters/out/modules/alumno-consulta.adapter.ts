import { Injectable } from '@nestjs/common';
import { AlumnoConsultaPort, AlumnoParaPlan, AlumnoResumen } from '../../../../application/ports/alumno-consulta.ports';
import { ObtenerAlumnoUseCase } from '../../../../../alumnos/application/use-cases/obtener-alumno/obtener-alumno.use-case';
import { ObtenerAlumnoQuery } from '../../../../../alumnos/application/use-cases/obtener-alumno/obtener-alumno.query';
import { ListarAlumnosUseCase } from '../../../../../alumnos/application/use-cases/listar-alumnos/listar-alumnos.use-case';

@Injectable()
export class AlumnoConsultaAdapter implements AlumnoConsultaPort {
  constructor(
    private readonly obtenerAlumnoUseCase: ObtenerAlumnoUseCase,
    private readonly listarAlumnosUseCase: ListarAlumnosUseCase,
  ) {}

  async obtenerAlumno(id: number): Promise<AlumnoParaPlan | null> {
    const response = await this.obtenerAlumnoUseCase.execute(new ObtenerAlumnoQuery(id));
    if (!response) return null;
    
    // Traducimos la response de Alumnos a nuestro vocabulario
    return {
      id: response.id,
      activo: response.activo,
    };
  }

  async obtenerTodos(): Promise<AlumnoResumen[]> {
    const responses = await this.listarAlumnosUseCase.execute();
    return responses.map(resp => ({
      id: resp.id,
      nombre: resp.nombre,
      apellido: resp.apellido,
      dni: resp.dni,
      objetivo: resp.objetivos[0] ?? 'Sin objetivo',
    }));
  }
}