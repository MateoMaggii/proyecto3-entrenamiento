import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { IniciarSesionUseCase } from '../../../../application/use-cases/iniciar-sesion/iniciar-sesion.use-case';
import { IniciarSesionCommand } from '../../../../application/use-cases/iniciar-sesion/iniciar-sesion.command';
import { ConsultarSesionEnCursoUseCase } from '../../../../application/use-cases/consultar-sesion-en-curso/consultar-sesion-en-curso.use-case';
import { ConsultarSesionEnCursoQuery } from '../../../../application/use-cases/consultar-sesion-en-curso/consultar-sesion-en-curso.query';
import { IniciarSesionDto } from './dtos/iniciar-sesion.dto';
import { FinalizarSesionUseCase } from 'src/modules/sesiones-entrenamiento/application/use-cases/finalizar-sesion/finalizar-sesion.use-case';
import { FinalizarSesionCommand } from 'src/modules/sesiones-entrenamiento/application/use-cases/finalizar-sesion/finalizar-sesion.command';
import { ObtenerRecordsPesoUseCase } from 'src/modules/sesiones-entrenamiento/application/use-cases/obtener-records-peso/obtener-records-peso.use-case';
import { ObtenerRecordsPesoQuery } from 'src/modules/sesiones-entrenamiento/application/use-cases/obtener-records-peso/obtener-records-peso.query';
import { RegistrarAvanceSesionDto } from './dtos/registrar-avance-sesion.dto';
import { RegistrarAvanceSesionCommand } from 'src/modules/sesiones-entrenamiento/application/use-cases/registrar-avance-sesion/registrar-avance-sesion.command';
import { RegistrarAvanceSesionUseCase } from 'src/modules/sesiones-entrenamiento/application/use-cases/registrar-avance-sesion/registrar-avance-sesion.use-case';

import { ConsultarHistorialAlumnoUseCase } from 'src/modules/sesiones-entrenamiento/application/use-cases/consultar-historial-alumno/consultar-historial-alumno.use-case';
import { ConsultarHistorialAlumnoQuery } from 'src/modules/sesiones-entrenamiento/application/use-cases/consultar-historial-alumno/consultar-historial-alumno.query';
import { ObtenerUltimoRegistroEjercicioUseCase } from 'src/modules/sesiones-entrenamiento/application/use-cases/obtener-ultimo-registro-ejercicio/obtener-ultimo-registro-ejercicio.use-case';
import { ObtenerUltimoRegistroEjercicioQuery } from 'src/modules/sesiones-entrenamiento/application/use-cases/obtener-ultimo-registro-ejercicio/obtener-ultimo-registro-ejercicio.query';

@Controller('sesiones-entrenamiento')
export class SesionesController {
  constructor(
    private readonly iniciarUseCase: IniciarSesionUseCase,
    private readonly consultarEnCursoUseCase: ConsultarSesionEnCursoUseCase,
    private readonly finalizarUseCase: FinalizarSesionUseCase,
    private readonly obtenerRecordPesoUseCase: ObtenerRecordsPesoUseCase,
    private readonly registrarAvanceSesionUseCase: RegistrarAvanceSesionUseCase,
    private readonly consultarHistorialAlumnoUseCase: ConsultarHistorialAlumnoUseCase,
    private readonly obtenerUltimoRegistroUseCase: ObtenerUltimoRegistroEjercicioUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async iniciar(@Body() dto: IniciarSesionDto) {
    const command = new IniciarSesionCommand(dto.alumnoId, dto.rutinaId);
    return this.iniciarUseCase.execute(command);
  }

  @Get('alumno/:alumnoId/en-curso')
  async findEnCurso(@Param('alumnoId', ParseIntPipe) alumnoId: number) {
    return this.consultarEnCursoUseCase.execute(new ConsultarSesionEnCursoQuery(alumnoId));
  }

  @Get('recordspeso/:alumnoId')
  async obtenerRecordPeso(@Param('alumnoId', ParseIntPipe) alumnoId: number){
    const query = new ObtenerRecordsPesoQuery(alumnoId);
    return this.obtenerRecordPesoUseCase.execute(query);
  }

  @Get('historial/:alumnoId/:planId')
  async historialAlumno(
    @Param('alumnoId', ParseIntPipe) alumnoId: number,
    @Param('planId', ParseIntPipe) planId: number,
  ) {
    return this.consultarHistorialAlumnoUseCase.execute(
      new ConsultarHistorialAlumnoQuery(alumnoId, planId),
    );
  }

  @Get('peso-previo/:alumnoId/:ejercicioId')
  async pesoPrevio(
    @Param('alumnoId', ParseIntPipe) alumnoId: number,
    @Param('ejercicioId', ParseIntPipe) ejercicioId: number,
  ) {
    return this.obtenerUltimoRegistroUseCase.execute(
      new ObtenerUltimoRegistroEjercicioQuery(alumnoId, ejercicioId),
    );
  }

  @Patch(':id/finalizar')
  async finalizar(@Param('id', ParseIntPipe) id: number) {
    const command = new FinalizarSesionCommand(id);
    return this.finalizarUseCase.execute(command);
  }

  @Patch(':id/avance')
  async registrarAvance(@Param('id', ParseIntPipe) id: number, @Body() dto: RegistrarAvanceSesionDto,) {
    // Mapeamos el DTO al Command para que TypeScript esté feliz
    const command = new RegistrarAvanceSesionCommand(
      id,
      dto.registros.map(reg => ({
        ejercicioId: reg.ejercicioId,
        series: reg.series.map(s => ({
          numeroSerie: s.numeroSerie,
          peso: s.peso,
          repeticiones: s.repeticiones,
        })),
      })),
      dto.bloques ? {
        calentamiento: dto.bloques.calentamiento,
        cardio: dto.bloques.cardio,
        estiramiento: dto.bloques.estiramiento,
      } : undefined,
    );

    return this.registrarAvanceSesionUseCase.execute(command);
  }
}