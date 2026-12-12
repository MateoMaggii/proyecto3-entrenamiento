import { Injectable } from '@nestjs/common';
import { AlumnoConsultaPort, AlumnoParaAuth } from '../../../../aplication/ports/alumno-consulta.port';
import { ObtenerAlumnoPorCorreoUseCase } from '../../../../../alumnos/application/use-cases/obtener-alumno-por-correo/obtener-alumno-por-correo.use-case';

@Injectable()
export class AlumnoConsultaAdapter implements AlumnoConsultaPort {
  constructor(
    private readonly obtenerAlumnoPorCorreoUseCase: ObtenerAlumnoPorCorreoUseCase,
  ) {}

  async obtenerPorCorreo(correo: string): Promise<AlumnoParaAuth | null> {
    // Llamamos al Use Case de Alumnos
    const response = await this.obtenerAlumnoPorCorreoUseCase.execute(correo);
    if (!response) return null;

    // Traducimos la Response al vocabulario de Autenticación
    return {
      id: response.id,
      nombre: response.nombre,
      apellido: response.apellido,
      correo: response.correo,
      contrasenia: response.contrasenia, 
      activo: response.activo,
    };
  }
}