import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ObtenerEvolucionPesosUseCase } from '../../../../application/use-cases/obtener-evolucion-pesos/obtener-evolucion-pesos.use-case';
import { ObtenerResumenPlanUseCase } from '../../../../application/use-cases/obtener-resumen-plan/obtener-resumen-plan.use-case';
import { ObtenerGruposTrabajadosUseCase } from '../../../../application/use-cases/obtener-grupos-trabajados/obtener-grupos-trabajados.use-case';

@Controller('evolucion')
export class EvolucionController {
  constructor(
    private readonly obtenerEvolucionPesosUseCase: ObtenerEvolucionPesosUseCase,
    private readonly obtenerResumenPlanUseCase: ObtenerResumenPlanUseCase,
    private readonly obtenerGruposTrabajadosUseCase: ObtenerGruposTrabajadosUseCase,
  ) {}

  @Get('alumno/:alumnoId/pesos')
  async getEvolucionPesos(@Param('alumnoId', ParseIntPipe) alumnoId: number) {
    return this.obtenerEvolucionPesosUseCase.execute(alumnoId);
  }

  @Get('alumno/:alumnoId/resumen-plan')
  async getResumenPlan(@Param('alumnoId', ParseIntPipe) alumnoId: number) {
    return this.obtenerResumenPlanUseCase.execute(alumnoId);
  }

  @Get('alumno/:alumnoId/grupos-trabajados')
  async getGruposTrabajados(@Param('alumnoId', ParseIntPipe) alumnoId: number) {
    return this.obtenerGruposTrabajadosUseCase.execute(alumnoId);
  }
}