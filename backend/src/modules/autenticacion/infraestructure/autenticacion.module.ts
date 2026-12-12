import { Module } from '@nestjs/common';

import { AuthController } from './adapters/in/http/auth.controller';
import { UsuarioTypeOrmRepository } from './adapters/out/persistence/usuario.typeorm.repository';
import { USUARIO_REPOSITORY } from '../domain/repositories/usuario.repository';
import { LoginUseCase } from '../aplication/use-cases/login/login.use-case';

// Importamos la entidad de alumnos porque vamos a consultar esa tabla
import { AlumnosModule } from '../../../modules/alumnos/infrastructure/alumnos.module';
import { AlumnoConsultaAdapter } from './adapters/out/modules/alumno-consulta.adapter';
import { ALUMNO_CONSULTA_PORT } from '../aplication/ports/alumno-consulta.port';

@Module({
  imports: [
    AlumnosModule,
  ],
  controllers: [AuthController],
  providers: [
    { provide: ALUMNO_CONSULTA_PORT, useClass: AlumnoConsultaAdapter },
    LoginUseCase,
  ],
})
export class AutenticacionModule {}