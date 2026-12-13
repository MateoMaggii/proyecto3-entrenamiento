import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Inject, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { CrearAlumnoUseCase } from '../../../../application/use-cases/crear-alumno/crear-alumno.use-case';
import { CrearAlumnoCommand } from '../../../../application/use-cases/crear-alumno/crear-alumno.command';
import { ModificarAlumnoUseCase } from '../../../../application/use-cases/modificar-alumno/modificar-alumno.use-case';
import { ModificarAlumnoCommand } from '../../../../application/use-cases/modificar-alumno/modificar-alumno.command';
import { EliminarAlumnoUseCase } from '../../../../application/use-cases/eliminar-alumno/eliminar-alumno.use-case';
import { EliminarAlumnoCommand } from '../../../../application/use-cases/eliminar-alumno/eliminar-alumno.command';
import { ObtenerAlumnoUseCase } from '../../../../application/use-cases/obtener-alumno/obtener-alumno.use-case';
import { ObtenerAlumnoQuery } from '../../../../application/use-cases/obtener-alumno/obtener-alumno.query';
import { ALUMNO_FINDER, type AlumnoFinder } from '../../../../application/finders/alumno.finder';
import { CrearAlumnoDto } from './dtos/crear-alumno.dto';
import { ModificarAlumnoDto } from './dtos/modificar-alumno.dto';
import { AlumnoResponse } from '../../../../application/responses/alumno.response';
import { BuscarAlumnosQuery } from '../../../../application/use-cases/buscar-alumnos/buscar-alumnos.query';
import { BuscarAlumnosUseCase } from '../../../../application/use-cases/buscar-alumnos/buscar-alumnos.use-case';
import { ListarAlumnosQueryDto } from './dtos/listar-alumnos-query.dto';

@Controller('alumnos')
export class AlumnosController {
  constructor(
    private readonly crearUseCase: CrearAlumnoUseCase,
    private readonly modificarUseCase: ModificarAlumnoUseCase,
    private readonly eliminarUseCase: EliminarAlumnoUseCase,
    private readonly obtenerUseCase: ObtenerAlumnoUseCase,
    private readonly buscarAlumnosUseCase: BuscarAlumnosUseCase,
    @Inject(ALUMNO_FINDER)
      private readonly alumnoFinder: AlumnoFinder, // Para listar (si no usás un use case para eso)
    ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CrearAlumnoDto): Promise<AlumnoResponse> {
    const command = new CrearAlumnoCommand(
      dto.nombre, dto.apellido, dto.dni, dto.telefono, dto.correo, dto.contrasenia, dto.objetivos
    );
    return this.crearUseCase.execute(command);
  }

  @Get()
  async findAll(): Promise<AlumnoResponse[]> {
    return this.alumnoFinder.listarTodos(); // Usamos el Finder directo para listar
  }

  @Get('buscar')
  async search(@Query('termino') termino: string): Promise<AlumnoResponse[]> {
    return this.buscarAlumnosUseCase.execute(new BuscarAlumnosQuery(termino));
  }

  @Get('consulta')
  async consultar(@Query() filtros: ListarAlumnosQueryDto) {
    return this.alumnoFinder.consultar(filtros);
  }
  
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<AlumnoResponse | null> {
    return this.obtenerUseCase.execute(new ObtenerAlumnoQuery(id));
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: ModificarAlumnoDto): Promise<AlumnoResponse> {
    const command = new ModificarAlumnoCommand(
      id, dto.nombre, dto.apellido, dto.dni, dto.telefono, dto.correo, dto.contrasenia, dto.objetivos
    );
    return this.modificarUseCase.execute(command);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.eliminarUseCase.execute(new EliminarAlumnoCommand(id));
  }
}