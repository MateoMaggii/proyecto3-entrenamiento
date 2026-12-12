import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_FINDER, type AlumnoFinder } from '../finders/alumno.finder';
import { CorreoAlumnoDuplicadoException } from '../../domain/exceptions/correo-alumno-duplicado.exception';
import { DniAlumnoDuplicadoException } from '../../domain/exceptions/dni-alumno-duplicado.exception';

@Injectable()
export class AlumnoUnicoValidator {
  constructor(
    @Inject(ALUMNO_FINDER)
    private readonly finder: AlumnoFinder,
  ) {}

  async validarCorreoUnico(correo: string): Promise<void> {
    const existente = await this.finder.buscarPorCorreo(correo);
    if (existente) {
      throw new CorreoAlumnoDuplicadoException(correo);
    }
  }

  async validarCorreoUnicoParaModificar(idActual: number, correo: string): Promise<void> {
    const existente = await this.finder.buscarPorCorreo(correo);
    // Si existe, pero es de OTRO alumno, lanzamos error.
    if (existente && existente.id !== idActual) {
      throw new CorreoAlumnoDuplicadoException(correo);
    }
  }

  async validarDniUnico(dni: string): Promise<void> {
    const existente = await this.finder.buscarPorDni(dni);
    if (existente) {
      throw new DniAlumnoDuplicadoException(dni);
    }
  }

  async validarDniUnicoParaModificar(idActual: number, dni: string): Promise<void> {
    const existente = await this.finder.buscarPorDni(dni);
    if (existente && existente.id !== idActual) {
      throw new DniAlumnoDuplicadoException(dni);
    }
  }
}
