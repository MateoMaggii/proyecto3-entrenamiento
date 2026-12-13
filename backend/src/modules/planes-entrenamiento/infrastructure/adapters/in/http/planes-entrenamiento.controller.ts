import { Body, Controller, Get, HttpCode, HttpStatus, Inject, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { CrearPlanEntrenamientoUseCase } from '../../../../application/use-cases/crear-plan-entrenamiento/crear-plan-entrenamiento.use-case';
import { InactivarPlanEntrenamientoUseCase } from '../../../../application/use-cases/inactivar-plan-entrenamiento/inactivar-plan-entrenamiento.use-case';
import { ObtenerPlanActivoUseCase } from '../../../../application/use-cases/obtener-plan-activo/obtener-plan-activo.use-case';
import { PLAN_ENTRENAMIENTO_FINDER, type PlanEntrenamientoFinder } from '../../../../application/finders/plan-entrenamiento.finder';
import { CrearPlanEntrenamientoCommand } from '../../../../application/use-cases/crear-plan-entrenamiento/crear-plan-entrenamiento.command';
import { InactivarPlanEntrenamientoCommand } from '../../../../application/use-cases/inactivar-plan-entrenamiento/inactivar-plan-entrenamiento.command';
import { ObtenerPlanActivoQuery } from '../../../../application/use-cases/obtener-plan-activo/obtener-plan-activo.query';
import { CrearPlanEntrenamientoDto } from './dtos/crear-plan-entrenamiento.dto';
import { PlanResponse } from '../../../../../planes-entrenamiento/application/responses/plan-entrenamiento.response';
import { ObtenerAlumnosConPlanQuery } from '../../../../../planes-entrenamiento/application/use-cases/obtener-alumnos-con-plan/obtener-alumnos-con-plan.query';
import { ObtenerAlumnosConPlanUseCase } from '../../../../../planes-entrenamiento/application/use-cases/obtener-alumnos-con-plan/obtener-alumnos-con-plan.use-case';
import { ObtenerPlanesInactivosUseCase } from '../../../../application/use-cases/obtener-planes-inactivos/obtener-planes-inactivos.use-case';
import { ObtenerPlanesInactivosQuery } from '../../../../application/use-cases/obtener-planes-inactivos/obtener-planes-inactivos.query';
import { obtenerPlanesActivosUseCase } from '../../../../../planes-entrenamiento/application/use-cases/obtener-planes-activos/obtener-planes-activos.use-case';
import { ListarTodosPlanesUseCase } from '../../../../../planes-entrenamiento/application/use-cases/listar-todos-planes/listar-todos-planes.use-case';
import { ListarTodosPlanesQuery } from '../../../../../planes-entrenamiento/application/use-cases/listar-todos-planes/listar-todos-planes.query';
import { ObtenerPlanPorIdUseCase } from '../../../../../planes-entrenamiento/application/use-cases/obtener-plan-por-id/obtener-plan-por-id.use-case';

@Controller('planes-entrenamiento')
export class PlanesController {
  constructor(
    private readonly crearUseCase: CrearPlanEntrenamientoUseCase,
    private readonly inactivarUseCase: InactivarPlanEntrenamientoUseCase,
    private readonly obtenerActivoUseCase: ObtenerPlanActivoUseCase,
    private readonly obtenerAlumnosConPlanUseCase: ObtenerAlumnosConPlanUseCase,
    @Inject(PLAN_ENTRENAMIENTO_FINDER)
    private readonly finder: PlanEntrenamientoFinder,
    private readonly obtenerPlanesInactivosUseCase: ObtenerPlanesInactivosUseCase,
    private readonly obtenerPlanesActivosUseCase: obtenerPlanesActivosUseCase,
    private readonly obtenerPorIdUseCase: ObtenerPlanPorIdUseCase,
    private readonly listarTodosUseCase: ListarTodosPlanesUseCase
  ){}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CrearPlanEntrenamientoDto): Promise<PlanResponse> {
    const command = new CrearPlanEntrenamientoCommand(
      dto.alumnoId,
      dto.nombre,
      new Date(dto.fechaInicio),
      dto.microPausa,
      dto.macroPausa,
      dto.rutinas.map(r => ({
        items: r.items.map(i => ({
          ejercicioId: i.ejercicioId,
          tipo: i.tipo,
          pesoInicial: i.pesoInicialRecomendado ?? null,
          observacion: i.observacion ?? null,
        }))
      })),
      dto.incluyeCardio, 
      dto.incluyeEstiramiento        
    );

    return this.crearUseCase.execute(command);
  }

  @Get()
  async findAll(): Promise<PlanResponse[]> {
    return this.listarTodosUseCase.execute(new ListarTodosPlanesQuery());
  }

  @Get('inactivos')
  async findInactivos(): Promise<PlanResponse[]> {
    return this.obtenerPlanesInactivosUseCase.execute(new ObtenerPlanesInactivosQuery());
  }

  @Get('activos')
  async findActivos(): Promise<PlanResponse[]> {
    return this.obtenerPlanesActivosUseCase.execute();
  }

  @Get('alumnos')
  async getAlumnosConEstado() {
    return this.obtenerAlumnosConPlanUseCase.execute(new ObtenerAlumnosConPlanQuery());
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number) {
    return this.obtenerPorIdUseCase.execute(id);
  }

  @Get('alumno/:alumnoId/activo')
  async findActivo(@Param('alumnoId', ParseIntPipe) alumnoId: number) {
    return this.obtenerActivoUseCase.execute(new ObtenerPlanActivoQuery(alumnoId));
  }

  @Get('alumno/:alumnoId')
  async findHistorial(@Param('alumnoId', ParseIntPipe) alumnoId: number) {
    return this.finder.listarPorAlumno(alumnoId);
  }

  @Patch(':id/inactivar')
  async inactivar(@Param('id', ParseIntPipe) id: number) {
    return this.inactivarUseCase.execute(new InactivarPlanEntrenamientoCommand(id));
  }
}