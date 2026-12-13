import { IsIn, IsOptional, IsString } from 'class-validator';
import { PaginacionDto } from '../../../../../../../shared/infrastructure/http/dtos/Paginacion.dto'

export class ListarAlumnosQueryDto extends PaginacionDto {
  @IsOptional()
  @IsString({ message: 'El término de búsqueda debe ser una cadena de texto.' })
  termino?: string;

  @IsOptional()
  @IsIn(['ACTIVO', 'INACTIVO'])
  estado?: 'ACTIVO' | 'INACTIVO';
}
