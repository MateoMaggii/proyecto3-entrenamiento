import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_FINDER, type AlumnoFinder } from '../../finders/alumno.finder';
import { AlumnoParaAuthResponse, AlumnoResponse } from '../../responses/alumno.response';

@Injectable()
export class ObtenerAlumnoPorCorreoUseCase {
  constructor(@Inject(ALUMNO_FINDER) private readonly finder: AlumnoFinder) {}

  async execute(correo: string): Promise<AlumnoParaAuthResponse | null> {
    return this.finder.buscarPorCorreo(correo);
  }
}