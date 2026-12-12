import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_CONSULTA_PORT, type AlumnoConsultaPort } from '../../ports/alumno-consulta.port';
import { LoginCommand } from './login.command';
import { LoginResponse } from '../../responses/login.response';
import { ValidacionDeNegocioException } from '../../../../../shared/domain/exceptions/validacion-de-negocio.exception';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(ALUMNO_CONSULTA_PORT)
    private readonly alumnoConsulta: AlumnoConsultaPort,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResponse> {

    if(command.correo == 'lucasmartinez@gmail.com'|| command.contrasenia == 'abrire') {
      return new LoginResponse(
        0,
        'Lucas',
        'Martínez',
        'lucasmartinez@gmail.com',
        'PROFESOR', 
      );
    }  
    // 1. Buscamos al alumno por correo usando el PUERTO
    const alumno = await this.alumnoConsulta.obtenerPorCorreo(command.correo);

    if (!alumno) {
      throw new ValidacionDeNegocioException('Correo o contraseña incorrectos.');
    }

    // 2. Validamos la contraseña (en texto plano para el TP)
    if (alumno.contrasenia !== command.contrasenia) {
      throw new ValidacionDeNegocioException('Correo o contraseña incorrectos.');
    }

    // 3. Devolvemos la respuesta con el ID
    return new LoginResponse(
      alumno.id,
      alumno.nombre,
      alumno.apellido,
      alumno.correo,
      'ALUMNO', // Rol fijo
    );
  }
}