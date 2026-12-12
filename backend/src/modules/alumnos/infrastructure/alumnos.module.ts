import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Controllers
import { AlumnosController } from './adapters/in/http/alumnos.controller';

// ORM
import { AlumnoOrmEntity } from './adapters/out/persistence/orm-entities/alumno.orm-entity';
import { AlumnoTypeOrmRepository } from './adapters/out/persistence/alumno.typeorm.repository';
import { AlumnoTypeOrmFinder } from './adapters/out/persistence/alumno.typeorm.finder';

// Puertos
import { ALUMNO_REPOSITORY } from '../domain/repositories/alumno.repository';
import { ALUMNO_FINDER } from '../application/finders/alumno.finder';
import { RELOJ_PORT } from '../../../shared/application/ports/reloj.port';
import { RelojSystemAdapter } from '../../../shared/infrastructure/adapters/reloj.system';

// Aplicación (Use Cases y Validators)
import { AlumnoUnicoValidator } from '../application/validators/alumno-unico.validator';
import { CrearAlumnoUseCase } from '../application/use-cases/crear-alumno/crear-alumno.use-case';
import { ModificarAlumnoUseCase } from '../application/use-cases/modificar-alumno/modificar-alumno.use-case';
import { EliminarAlumnoUseCase } from '../application/use-cases/eliminar-alumno/eliminar-alumno.use-case';
import { ObtenerAlumnoUseCase } from '../application/use-cases/obtener-alumno/obtener-alumno.use-case';
import { BuscarAlumnosUseCase } from '../application/use-cases/buscar-alumnos/buscar-alumnos.use-case';
import { ListarAlumnosUseCase } from '../application/use-cases/listar-alumnos/listar-alumnos.use-case';
import { ObtenerAlumnoPorCorreoUseCase } from '../application/use-cases/obtener-alumno-por-correo/obtener-alumno-por-correo.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([AlumnoOrmEntity])],
  controllers: [AlumnosController],
  providers: [
    // Repositorios y Finders
    { provide: ALUMNO_REPOSITORY, useClass: AlumnoTypeOrmRepository },
    { provide: ALUMNO_FINDER, useClass: AlumnoTypeOrmFinder },
    
    // Puertos Shared
    { provide: RELOJ_PORT, useClass: RelojSystemAdapter },

    // Validators y Use Cases
    AlumnoUnicoValidator,
    CrearAlumnoUseCase,
    ModificarAlumnoUseCase,
    EliminarAlumnoUseCase,
    ObtenerAlumnoUseCase,
    BuscarAlumnosUseCase,
    ListarAlumnosUseCase,
    ObtenerAlumnoPorCorreoUseCase
  ],
  exports: [
    // Exportamos los Use Cases que podrían ser usados por otros módulos
    ObtenerAlumnoUseCase,
    ListarAlumnosUseCase,
    ObtenerAlumnoPorCorreoUseCase 
  ],
})
export class AlumnosModule {}